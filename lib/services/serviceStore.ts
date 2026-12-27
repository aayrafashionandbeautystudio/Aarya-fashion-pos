import { isSupabaseConfigured, supabase } from '../supabase'
import type { Service, ServiceCategory } from '../types'

// Services live in their own tables and never touch products, stock or barcodes.

const SETUP_HINT = 'Services need a database update: run supabase_services_migration.sql in Supabase.'

type DbError = { code?: string; message?: string } | null

const isMissingTable = (e: DbError) =>
  !!e && (e.code === 'PGRST205' || e.code === '42P01' || /could not find the table|does not exist/i.test(e.message || ''))

const fail = (e: DbError, duplicate: string): never => {
  if (isMissingTable(e)) throw new Error(SETUP_HINT)
  if (e?.code === '23505') throw new Error(duplicate)
  throw new Error(e?.message || 'Could not save. Try again.')
}

const requireDb = () => {
  if (!isSupabaseConfigured) throw new Error('Database not connected')
}

type ServiceRow = {
  id: string
  name: string
  category_id: number | null
  selling_price: number | string
  created_at: string
  service_categories?: { name: string } | null
}

const SERVICE_COLUMNS = 'id, name, category_id, selling_price, created_at, service_categories(name)'

const toService = (r: ServiceRow): Service => ({
  id: r.id,
  name: r.name,
  category_id: r.category_id === null ? null : String(r.category_id),
  category: r.service_categories?.name || '',
  selling_price: Number(r.selling_price) || 0,
  created_at: r.created_at,
})

export type ServiceInput = { name: string; category_id: string; selling_price: number }

const toRow = (input: ServiceInput) => {
  const name = input.name.trim()
  const price = Number(input.selling_price)
  if (!name) throw new Error('Service name is required.')
  if (!input.category_id) throw new Error('Choose a service category.')
  if (!(price > 0) || price > 99999999.99) throw new Error('Enter a selling price greater than 0.')
  return { name, category_id: Number(input.category_id), selling_price: Math.round(price * 100) / 100 }
}

export const serviceStore = {
  /** `setupNeeded` is true until supabase_services_migration.sql has been run. */
  async list(): Promise<{ services: Service[]; categories: ServiceCategory[]; setupNeeded: boolean; error: string | null }> {
    const empty = { services: [], categories: [], setupNeeded: false, error: null }
    if (!isSupabaseConfigured) return empty
    const [cats, svcs] = await Promise.all([
      supabase.from('service_categories').select('id, name').eq('is_active', true).order('sort_order').order('name'),
      supabase.from('services').select(SERVICE_COLUMNS).eq('is_active', true).order('name'),
    ])
    const error = cats.error || svcs.error
    if (error) return isMissingTable(error) ? { ...empty, setupNeeded: true } : { ...empty, error: error.message }
    return {
      ...empty,
      categories: (cats.data || []).map((c) => ({ id: String(c.id), name: c.name })),
      services: ((svcs.data || []) as unknown as ServiceRow[]).map(toService),
    }
  },

  async addCategory(rawName: string): Promise<void> {
    requireDb()
    const name = rawName.trim()
    if (!name) throw new Error('Please enter a category name.')
    const duplicate = 'That service category already exists.'
    const { error } = await supabase.from('service_categories').insert({ name })
    if (!error) return
    if (error.code !== '23505') fail(error, duplicate)
    // The name was used before and deleted: switch that category on again.
    const { data } = await supabase.from('service_categories').select('id, name').eq('is_active', false)
    const old = (data || []).find((c) => c.name.toLowerCase() === name.toLowerCase())
    if (!old) throw new Error(duplicate)
    const { error: upErr } = await supabase.from('service_categories').update({ is_active: true, name }).eq('id', old.id)
    if (upErr) fail(upErr, duplicate)
  },

  async renameCategory(id: string, rawName: string): Promise<void> {
    requireDb()
    const name = rawName.trim()
    if (!name) throw new Error('Category name cannot be empty.')
    const { error } = await supabase.from('service_categories').update({ name }).eq('id', id)
    if (error) fail(error, 'Another service category (it may be a deleted one) already uses that name.')
  },

  async removeCategory(id: string): Promise<void> {
    requireDb()
    const { error } = await supabase.from('service_categories').update({ is_active: false }).eq('id', id)
    if (error) fail(error, '')
  },

  async save(id: string | null, input: ServiceInput): Promise<Service> {
    requireDb()
    const row = toRow(input)
    const query = id
      ? supabase.from('services').update(row).eq('id', id).eq('is_active', true)
      : supabase.from('services').insert(row)
    const { data, error } = await query.select(SERVICE_COLUMNS).single()
    if (error || !data) return fail(error, 'A service with this name already exists.')
    return toService(data as unknown as ServiceRow)
  },

  /** Hidden rather than erased, so past bills keep their link to it. */
  async remove(id: string): Promise<void> {
    requireDb()
    const { error } = await supabase.from('services').update({ is_active: false }).eq('id', id)
    if (error) fail(error, '')
  },
}

import { supabase } from '../lib/supabase'
import { DOCUMENT_PREFIXES, PROJECT_STATUS } from '../constants/documentTypes'

// ─────────────────────────────────────────────
// CLIENTS
// ─────────────────────────────────────────────

export async function getClients() {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createClient(payload) {
  const { data, error } = await supabase
    .from('clients')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────
// PROJECTS
// ─────────────────────────────────────────────

export async function getProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*, clients(client_name, client_code)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, clients(*)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createProject(payload) {
  const { data, error } = await supabase
    .from('projects')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function archiveProject(id) {
  const { error } = await supabase
    .from('projects')
    .update({ status: PROJECT_STATUS.ARCHIVED })
    .eq('id', id)
  if (error) throw error
}

// ─────────────────────────────────────────────
// QUOTATION ENTRIES
// ─────────────────────────────────────────────

export async function getQuotationEntries(projectId) {
  const { data, error } = await supabase
    .from('quotation_entries')
    .select('*')
    .eq('project_id', projectId)
    .order('entry_date', { ascending: true })
  if (error) throw error
  return data
}

export async function addQuotationEntry(payload) {
  const { data, error } = await supabase
    .from('quotation_entries')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateQuotationEntry(id, payload) {
  const { data, error } = await supabase
    .from('quotation_entries')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteQuotationEntry(id) {
  const { error } = await supabase
    .from('quotation_entries')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ─────────────────────────────────────────────
// INVOICE ENTRIES
// ─────────────────────────────────────────────

export async function getInvoiceEntries(projectId) {
  const { data, error } = await supabase
    .from('invoice_entries')
    .select('*')
    .eq('project_id', projectId)
    .order('entry_date', { ascending: true })
  if (error) throw error
  return data
}

export async function addInvoiceEntry(payload) {
  const { data, error } = await supabase
    .from('invoice_entries')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateInvoiceEntry(id, payload) {
  const { data, error } = await supabase
    .from('invoice_entries')
    .update(payload)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteInvoiceEntry(id) {
  const { error } = await supabase
    .from('invoice_entries')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ─────────────────────────────────────────────
// GENERATED DOCUMENTS (immutable snapshots)
// ─────────────────────────────────────────────

export async function getGeneratedDocuments(projectId) {
  const { data, error } = await supabase
    .from('generated_documents')
    .select('*')
    .eq('project_id', projectId)
    .order('generated_on', { ascending: false })
  if (error) throw error
  return data
}

export async function saveGeneratedDocument(payload) {
  const { data, error } = await supabase
    .from('generated_documents')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────
// COMPANY SETTINGS
// ─────────────────────────────────────────────

export async function getCompanySettings() {
  const { data, error } = await supabase
    .from('company_settings')
    .select('*')
    .limit(1)
    .single()
  // PGRST116 = no rows — not a real error on first run
  if (error && error.code !== 'PGRST116') throw error
  return data ?? null
}

export async function upsertCompanySettings(payload) {
  const existing = await getCompanySettings()
  if (existing) {
    const { data, error } = await supabase
      .from('company_settings')
      .update(payload)
      .eq('id', existing.id)
      .select()
      .single()
    if (error) throw error
    return data
  }
  const { data, error } = await supabase
    .from('company_settings')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────
// AUTO-NUMBERING
// ─────────────────────────────────────────────

export async function getNextClientCode() {
  const year = new Date().getFullYear()
  const { count } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
  const num = String((count ?? 0) + 1).padStart(4, '0')
  return `CL-${year}-${num}`
}

export async function getNextProjectCode() {
  const year = new Date().getFullYear()
  const { count } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
  const num = String((count ?? 0) + 1).padStart(4, '0')
  return `PRJ-${year}-${num}`
}

export async function getNextDocumentNumber(type) {
  const year   = new Date().getFullYear()
  const prefix = DOCUMENT_PREFIXES[type]
  const { count } = await supabase
    .from('generated_documents')
    .select('*', { count: 'exact', head: true })
    .eq('document_type', type)
  const num = String((count ?? 0) + 1).padStart(4, '0')
  return `${prefix}-${year}-${num}`
}
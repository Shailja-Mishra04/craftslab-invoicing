import { useState, useEffect, useCallback } from 'react'
import {
  getQuotationEntries, addQuotationEntry, updateQuotationEntry, deleteQuotationEntry,
  getInvoiceEntries,   addInvoiceEntry,   updateInvoiceEntry,   deleteInvoiceEntry,
} from '../services/supabaseService'
import { DOCUMENT_TYPES } from '../constants/documentTypes'

/**
 * Single hook for both quotation and invoice entries.
 * Pass type = 'quotation' | 'invoice'.
 */
export function useEntries(projectId, type) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  // Pick the right service functions based on type
  const isQuotation = type === DOCUMENT_TYPES.QUOTATION
  const getFn     = isQuotation ? getQuotationEntries : getInvoiceEntries
  const addFn     = isQuotation ? addQuotationEntry   : addInvoiceEntry
  const updateFn  = isQuotation ? updateQuotationEntry : updateInvoiceEntry
  const deleteFn  = isQuotation ? deleteQuotationEntry : deleteInvoiceEntry

  const load = useCallback(async () => {
    if (!projectId) { setEntries([]); return }
    setLoading(true)
    setError(null)
    try {
      const data = await getFn(projectId)
      setEntries(data ?? [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [projectId, type]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load])

  // ── Mutations — optimistic update pattern ──

  async function addEntry(payload) {
    const entry = await addFn({ ...payload, project_id: projectId })
    setEntries(prev => [...prev, entry])
    return entry
  }

  async function updateEntry(id, payload) {
    const entry = await updateFn(id, payload)
    setEntries(prev => prev.map(e => e.id === id ? entry : e))
    return entry
  }

  async function deleteEntry(id) {
    await deleteFn(id)
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  return { entries, loading, error, addEntry, updateEntry, deleteEntry, reload: load }
}
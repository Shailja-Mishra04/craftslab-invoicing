import { useState, useEffect, useCallback } from 'react'
import {
  getGeneratedDocuments,
  saveGeneratedDocument,
  getNextDocumentNumber,
} from '../services/supabaseService'
import { calcSubtotal, calcGST } from '../utils/gstCalculations'

/**
 * Manages saved document snapshots for a project.
 */
export function useDocuments(projectId) {
  const [documents, setDocuments] = useState([])
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)

  const load = useCallback(async () => {
    if (!projectId) { setDocuments([]); return }
    setLoading(true)
    setError(null)
    try {
      const data = await getGeneratedDocuments(projectId)
      setDocuments(data ?? [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { load() }, [load])

  /**
   * Save an immutable snapshot.
   * @param {Object} opts
   * @param {'quotation'|'invoice'} opts.type
   * @param {Array}  opts.entries
   * @param {Object} opts.project
   * @param {Object} opts.client
   * @param {Object} opts.company
   * @param {number} opts.gstPercent
   * @param {string} [opts.notes]
   * @param {string} [opts.validUntil]
   */
  async function saveSnapshot({ type, entries, project, client, company, gstPercent, notes, validUntil }) {
    const docNumber  = await getNextDocumentNumber(type)
    const subtotal   = calcSubtotal(entries)
    const { grandTotal, cgst, sgst, roundOff } = calcGST(subtotal, gstPercent)

    // Full immutable JSON stored alongside the record
    const snapshot_json = {
      entries,
      totals: { subtotal, cgst, sgst, grandTotal, roundOff, gstPercent },
      client,
      project: { id: project.id, project_name: project.project_name, project_code: project.project_code },
      company,
      meta: { notes, validUntil, generatedOn: new Date().toISOString() },
    }

    const saved = await saveGeneratedDocument({
      project_id:      projectId,
      document_type:   type,
      document_number: docNumber,
      total_amount:    grandTotal,
      snapshot_json,
    })

    setDocuments(prev => [saved, ...prev])
    return { saved, docNumber }
  }

  return { documents, loading, error, saveSnapshot, reload: load }
}
import { useRef, useState, useEffect } from 'react'
import { useReactToPrint } from 'react-to-print'
import { useAppStore } from '../store/appStore'
import { useProject } from '../hooks/useProjects'
import { useEntries } from '../hooks/useEntries'
import { useDocuments } from '../hooks/useDocuments'
import { getCompanySettings } from '../services/supabaseService'
import EntryTable from '../components/tables/EntryTable'
import QuotationTemplate from '../templates/quotation/QuotationTemplate'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import { formatINR, todayISO } from '../utils/formatCurrency'
import { calcSubtotal, calcGST } from '../utils/gstCalculations'
import { GST_RATES, DEFAULT_GST_RATE } from '../constants/gstRates'
import { DOCUMENT_TYPES } from '../constants/documentTypes'
import { Printer, FileText, Eye, EyeOff } from 'lucide-react'

export default function QuotationPage() {
  const { activeProjectId } = useAppStore()
  const { project, loading: projLoading } = useProject(activeProjectId)
  const { entries, loading: entLoading, addEntry, updateEntry, deleteEntry } = useEntries(activeProjectId, DOCUMENT_TYPES.QUOTATION)
  const { saveSnapshot, saving } = useDocuments(activeProjectId)

  const [company,     setCompany]     = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [gstPercent,  setGstPercent]  = useState(DEFAULT_GST_RATE)
  const [notes,       setNotes]       = useState('')
  const [validUntil,  setValidUntil]  = useState('')
  const [snapshotMsg, setSnapshotMsg] = useState(null)

  const printRef = useRef()
  const handlePrint = useReactToPrint({ contentRef: printRef })

  useEffect(() => {
    getCompanySettings().then(setCompany).catch(console.error)
  }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return
    await deleteEntry(id)
  }

  async function handleSnapshot() {
    try {
      const { docNumber } = await saveSnapshot({
        type: DOCUMENT_TYPES.QUOTATION,
        entries,
        project,
        client:     project?.clients,
        company,
        gstPercent,
        notes,
        validUntil,
      })
      setSnapshotMsg(`Saved as ${docNumber}`)
      setTimeout(() => setSnapshotMsg(null), 3000)
    } catch (e) {
      alert('Error saving snapshot: ' + e.message)
    }
  }

  const subtotal = calcSubtotal(entries)
  const { totalGst, grandTotal } = calcGST(subtotal, gstPercent)

  // Minimalist Button Styles
  const btnBase = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    textTransform: 'uppercase',
    letterSpacing: '0.02em'
  }

  const secondaryBtn = {
    ...btnBase,
    background: '#fff',
    border: '1px solid #000',
    color: '#000'
  }

  const primaryBtn = {
    ...btnBase,
    background: '#000',
    border: '1px solid #000',
    color: '#fff',
    opacity: entries.length === 0 ? 0.5 : 1
  }

  if (projLoading || entLoading) return <Loader text="Loading quotation..." />

  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      {/* ── Toolbar ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>Quotation</h1>
          <div style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
            {project?.project_name} &middot; <span style={{ fontWeight: 600 }}>{project?.project_code}</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* GST selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>GST</label>
            <select
              value={gstPercent}
              onChange={e => setGstPercent(Number(e.target.value))}
              style={{ fontSize: '14px', padding: '8px 12px', border: '1px solid #000', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
            >
              {GST_RATES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          <button style={secondaryBtn} onClick={() => setShowPreview(v => !v)}>
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>

          <button style={secondaryBtn} onClick={handlePrint}>
            <Printer size={16} />
            Print / PDF
          </button>

          <button style={primaryBtn} onClick={handleSnapshot} disabled={entries.length === 0}>
            <FileText size={16} />
            {saving ? 'Saving...' : 'Save Snapshot'}
          </button>
        </div>
      </div>

      {snapshotMsg && (
        <div style={{ marginBottom: '24px', padding: '12px 16px', background: '#000', color: '#fff', fontSize: '14px', fontWeight: 600 }}>
          ✓ {snapshotMsg}
        </div>
      )}

      {/* ── Options row ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginBottom: '32px' }}>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Valid Until</div>
          <input
            type="date"
            value={validUntil}
            onChange={e => setValidUntil(e.target.value)}
            style={{ fontSize: '15px', padding: '10px', border: '1px solid #000', background: '#fff', width: '180px', outline: 'none' }}
          />
        </div>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Payment Note</div>
          <input
            type="text"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="e.g. 50% advance, 50% on completion"
            style={{ width: '100%', fontSize: '15px', padding: '10px', border: '1px solid #000', background: '#fff', outline: 'none' }}
          />
        </div>
      </div>

      {/* ── Summary bar ── */}
      {entries.length > 0 && (
        <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', padding: '20px 24px', border: '1px solid #000', marginBottom: '32px' }}>
          <Stat label="Entries"      value={entries.length} />
          <Stat label="Subtotal"     value={formatINR(subtotal)} />
          <Stat label={`GST ${gstPercent}%`} value={formatINR(totalGst)} />
          <Stat label="Grand Total"  value={formatINR(grandTotal)} highlight />
        </div>
      )}

      {/* ── Entry table ── */}
      <EntryTable
        entries={entries}
        onAdd={addEntry}
        onUpdate={updateEntry}
        onDelete={handleDelete}
      />

      {/* ── Preview Section ── */}
      <div style={{ marginTop: '48px' }}>
        {showPreview && (
          <>
            <div style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>A4 Preview</div>
            <div style={{ border: '1px solid #000', background: '#f5f5f5', padding: '32px', overflowX: 'auto' }}>
              <div style={{ transform: 'scale(0.85)', transformOrigin: 'top left', width: '210mm', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
                <QuotationTemplate
                  ref={printRef}
                  entries={entries}
                  project={project}
                  client={project?.clients}
                  company={company}
                  docNumber="Preview"
                  docDate={todayISO()}
                  validUntil={validUntil}
                  gstPercent={gstPercent}
                  notes={notes}
                />
              </div>
            </div>
          </>
        )}

        {!showPreview && (
          <div style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }}>
            <QuotationTemplate
              ref={printRef}
              entries={entries}
              project={project}
              client={project?.clients}
              company={company}
              docNumber={`QT-${new Date().getFullYear()}-DRAFT`}
              docDate={todayISO()}
              validUntil={validUntil}
              gstPercent={gstPercent}
              notes={notes}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, highlight }) {
  return (
    <div>
      <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#666', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: highlight ? '20px' : '18px', fontWeight: highlight ? 800 : 400, color: '#000' }}>
        {value}
      </div>
    </div>
  )
}
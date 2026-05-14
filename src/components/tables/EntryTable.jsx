import { useState } from 'react'
import { Trash2, Pencil, Check, X, Plus } from 'lucide-react'
import { formatINR, formatDate, todayISO } from '../../utils/formatCurrency'
import { calcLineAmount, calcSubtotal } from '../../utils/gstCalculations'
import Button from '../common/Button'

const EMPTY = { entry_date: todayISO(), description: '', quantity: '', unit: '', rate: '' }

export default function EntryTable({ entries = [], onAdd, onUpdate, onDelete }) {
  const [adding,  setAdding]  = useState(false)
  const [newRow,  setNewRow]  = useState(EMPTY)
  const [editId,  setEditId]  = useState(null)
  const [editRow, setEditRow] = useState({})

  // ── Add (FIXED VALIDATION) ──────────────────
  async function handleAdd() {
    const qty = parseFloat(newRow.quantity)
    const rate = parseFloat(newRow.rate)

    // Check if description exists and qty/rate are valid numbers (allowing 0)
    if (!newRow.description.trim() || isNaN(qty) || isNaN(rate)) {
      return
    }

    await onAdd({
      entry_date:  newRow.entry_date,
      description: newRow.description.trim(),
      quantity:    qty,
      unit:        newRow.unit.trim() || null,
      rate:        rate,
    })
    setNewRow(EMPTY)
    setAdding(false)
  }

  // ── Edit (FIXED VALIDATION) ──────────────────
  function startEdit(entry) {
    setEditId(entry.id)
    setEditRow({ ...entry, quantity: String(entry.quantity), rate: String(entry.rate), unit: entry.unit ?? '' })
  }

  async function confirmEdit() {
    const qty = parseFloat(editRow.quantity)
    const rate = parseFloat(editRow.rate)

    if (!editRow.description.trim() || isNaN(qty) || isNaN(rate)) {
      return
    }

    await onUpdate(editId, {
      entry_date:  editRow.entry_date,
      description: editRow.description.trim(),
      quantity:    qty,
      unit:        editRow.unit.trim() || null,
      rate:        rate,
    })
    setEditId(null)
  }

  const subtotal = calcSubtotal(entries)

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '8px', overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
              <TH>Date</TH>
              <TH wide>Description</TH>
              <TH right>Qty</TH>
              <TH>Unit</TH>
              <TH right>Rate (₹)</TH>
              <TH right>Amount (₹)</TH>
              <TH />
            </tr>
          </thead>

          <tbody>
            {entries.length === 0 && !adding && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No entries yet — add your first entry below.
                </td>
              </tr>
            )}

            {entries.map(entry => (
              <tr
                key={entry.id}
                style={{ borderBottom: '1px solid var(--border)', pageBreakInside: 'avoid', breakInside: 'avoid' }}
              >
                {editId === entry.id ? (
                  <>
                    <TD><CellInput type="date" value={editRow.entry_date} onChange={v => setEditRow(r => ({ ...r, entry_date: v }))} /></TD>
                    <TD wide><CellTextarea value={editRow.description} onChange={v => setEditRow(r => ({ ...r, description: v }))} /></TD>
                    <TD right><CellInput type="number" value={editRow.quantity} onChange={v => setEditRow(r => ({ ...r, quantity: v }))} align="right" /></TD>
                    <TD><CellInput value={editRow.unit} onChange={v => setEditRow(r => ({ ...r, unit: v }))} /></TD>
                    <TD right><CellInput type="number" value={editRow.rate} onChange={v => setEditRow(r => ({ ...r, rate: v }))} align="right" /></TD>
                    <TD right style={{ color: 'var(--text-muted)' }}>{formatINR(calcLineAmount(parseFloat(editRow.quantity) || 0, parseFloat(editRow.rate) || 0))}</TD>
                    <TD>
                      <RowActions>
                        <Button variant="ghost" size="sm" onClick={confirmEdit}><Check size={13} /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setEditId(null)}><X size={13} /></Button>
                      </RowActions>
                    </TD>
                  </>
                ) : (
                  <>
                    <TD style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{formatDate(entry.entry_date)}</TD>
                    <TD wide><div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{entry.description}</div></TD>
                    <TD right>{entry.quantity}</TD>
                    <TD>{entry.unit ?? '—'}</TD>
                    <TD right>{formatINR(entry.rate)}</TD>
                    <TD right style={{ fontWeight: 500 }}>{formatINR(parseFloat(entry.amount) || calcLineAmount(entry.quantity, entry.rate))}</TD>
                    <TD>
                      <RowActions>
                        <Button variant="ghost" size="sm" onClick={() => startEdit(entry)}><Pencil size={12} /></Button>
                        <Button variant="danger" size="sm" onClick={() => onDelete(entry.id)}><Trash2 size={12} /></Button>
                      </RowActions>
                    </TD>
                  </>
                )}
              </tr>
            ))}

            {/* New row (FIXED AMOUNT DISPLAY) */}
            {adding && (
              <tr style={{ background: '#FAFAF8', borderBottom: '1px solid var(--border)', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                <TD><CellInput type="date" value={newRow.entry_date} onChange={v => setNewRow(r => ({ ...r, entry_date: v }))} /></TD>
                <TD wide><CellTextarea placeholder="Description of work..." value={newRow.description} onChange={v => setNewRow(r => ({ ...r, description: v }))} /></TD>
                <TD right><CellInput type="number" placeholder="1" value={newRow.quantity} onChange={v => setNewRow(r => ({ ...r, quantity: v }))} align="right" /></TD>
                <TD><CellInput placeholder="unit" value={newRow.unit} onChange={v => setNewRow(r => ({ ...r, unit: v }))} /></TD>
                <TD right><CellInput type="number" placeholder="0.00" value={newRow.rate} onChange={v => setNewRow(r => ({ ...r, rate: v }))} align="right" /></TD>
                <TD right style={{ color: 'var(--text-muted)' }}>
                  {newRow.description && !isNaN(parseFloat(newRow.quantity)) && !isNaN(parseFloat(newRow.rate)) 
                    ? formatINR(calcLineAmount(parseFloat(newRow.quantity), parseFloat(newRow.rate))) 
                    : '—'}
                </TD>
                <TD>
                  <RowActions>
                    <Button variant="ghost" size="sm" onClick={handleAdd}><Check size={13} /></Button>
                    <Button variant="ghost" size="sm" onClick={() => { setAdding(false); setNewRow(EMPTY) }}><X size={13} /></Button>
                  </RowActions>
                </TD>
              </tr>
            )}
          </tbody>

          {entries.length > 0 && (
            <tfoot>
              <tr style={{ borderTop: '2px solid var(--border-strong)', background: 'var(--bg)' }}>
                <td colSpan={5} style={{ padding: '10px 12px', textAlign: 'right', fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                  Subtotal
                </td>
                <td style={{ padding: '10px 12px', textAlign: 'right', fontSize: '14px', fontWeight: 600 }}>
                  {formatINR(subtotal)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {!adding && (
        <div style={{ padding: '10px 14px', borderTop: entries.length ? '1px solid var(--border)' : 'none' }}>
          <button
            onClick={() => setAdding(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}
          >
            <Plus size={14} />
            Add entry
          </button>
        </div>
      )}
    </div>
  )
}

// ── Sub-components (Stay the same) ─────────────────────────────

function TH({ children, right, wide }) {
  return (
    <th style={{ padding: '9px 12px', textAlign: right ? 'right' : 'left', fontSize: '11px', fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', whiteSpace: 'nowrap', minWidth: wide ? '200px' : undefined }}>
      {children}
    </th>
  )
}

function TD({ children, right, wide, style, ...rest }) {
  return (
    <td style={{ padding: '9px 12px', textAlign: right ? 'right' : 'left', verticalAlign: 'top', minWidth: wide ? '200px' : undefined, ...style }} {...rest}>
      {children}
    </td>
  )
}

function RowActions({ children }) {
  return <div style={{ display: 'flex', gap: '2px', justifyContent: 'flex-end' }}>{children}</div>
}

function CellInput({ onChange, align, ...props }) {
  return (
    <input
      {...props}
      onChange={e => onChange(e.target.value)}
      style={{ width: '100%', padding: '4px 6px', border: '1px solid var(--border)', borderRadius: '4px', fontFamily: 'var(--font-sans)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', textAlign: align || 'left', minWidth: '60px' }}
    />
  )
}

function CellTextarea({ onChange, ...props }) {
  return (
    <textarea
      {...props}
      rows={2}
      onChange={e => onChange(e.target.value)}
      style={{ width: '100%', padding: '4px 6px', border: '1px solid var(--border)', borderRadius: '4px', fontFamily: 'var(--font-sans)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', resize: 'vertical', minWidth: '180px' }}
    />
  )
}
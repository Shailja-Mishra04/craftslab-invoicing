import { forwardRef } from 'react'
import { formatINR, formatDate } from '../../utils/formatCurrency'
import { amountToWords } from '../../utils/amountToWords'
import { calcSubtotal, calcGST } from '../../utils/gstCalculations'

const QuotationTemplate = forwardRef(function QuotationTemplate(
  { entries = [], project, client, company, docNumber, docDate, validUntil, gstPercent = 18, notes },
  ref
) {
  const subtotal = calcSubtotal(entries)
  const { totalGst, grandTotal } = calcGST(subtotal, gstPercent)

  // FIX: Logic to handle the "Preview" string so it doesn't show up on the UI
  const displayDocNumber = (!docNumber || docNumber === 'Preview') ? '—' : docNumber

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          body { margin: 0; -webkit-print-color-adjust: exact; }
          thead { display: table-header-group; }
          tfoot { display: table-footer-group; }
          .no-break { page-break-inside: avoid; break-inside: avoid; }
        }
      `}</style>

      <div
        ref={ref}
        id="print-area"
        style={{
          width: '210mm',
          minHeight: '297mm',
          background: '#ffffff',
          fontFamily: 'IBM Plex Sans, sans-serif',
          fontSize: '10pt',
          color: '#1A1916',
          padding: '14mm',
          boxSizing: 'border-box',
          margin: '0 auto',
          boxShadow: '0 0 10px rgba(0,0,0,0.05)' // Optional: makes it look like paper on screen
        }}
      >
        {/* ── HEADER ── */}
        <div className="no-break" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12mm' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '24pt', fontWeight: 700, letterSpacing: '-0.01em', marginBottom: '8pt' }}>QUOTATION</div>
            <div style={{ fontWeight: 600, fontSize: '11pt', marginBottom: '4pt' }}>{company?.company_name || 'Craftslab Interiors'}</div>
            <div style={{ fontSize: '9pt', color: '#444', lineHeight: 1.5, maxWidth: '300pt' }}>
              {company?.address || 'D-20, Adarsh Nagar Colony, Varanasi, 221010'}
            </div>
            <div style={{ marginTop: '4pt' }}>
              {company?.phone && <div style={{ fontSize: '9pt', color: '#555' }}>Phone: {company.phone}</div>}
              {company?.email && <div style={{ fontSize: '9pt', color: '#555' }}>Email: {company.email}</div>}
            </div>
          </div>
          
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            {company?.logo_url && (
              <img 
                src={company.logo_url} 
                alt="Logo" 
                style={{ 
                  height: '80pt', 
                  width: 'auto',
                  marginBottom: '10pt', 
                  display: 'block',
                  objectFit: 'contain'
                }} 
              />
            )}
            
            <table style={{ fontSize: '9pt', borderCollapse: 'collapse' }}>
              <tbody>
                <MetaRow label="Date" value={formatDate(docDate) || formatDate(new Date().toISOString())} />
                {/* Applied the fix here */}
                <MetaRow label="Quote #" value={displayDocNumber} />
                <MetaRow label="Customer ID" value={client?.client_code || '—'} />
                <MetaRow label="Valid Until" value={formatDate(validUntil) || '—'} />
              </tbody>
            </table>
          </div>
        </div>

        {/* ── CUSTOMER & PROJECT ── */}
        <div className="no-break" style={{ marginBottom: '8mm' }}>
          <div style={{ fontSize: '9pt', color: '#777', marginBottom: '3pt' }}>Customer</div>
          <div style={{ fontWeight: 600, fontSize: '10.5pt' }}>{client?.client_name || '—'}</div>
          {client?.address && <div style={{ fontSize: '9pt', color: '#555', lineHeight: 1.5, marginTop: '3pt', maxWidth: '280pt' }}>{client.address}</div>}
        </div>

        {project?.project_name && (
          <div style={{ marginBottom: '8mm', fontSize: '9.5pt', color: '#444', padding: '4pt 8pt', background: '#F9F9F7', borderRadius: '4px', display: 'inline-block', border: '1px solid #EEE' }}>
            Project: <span style={{ color: '#1A1916', fontWeight: 600 }}>{project.project_name}</span>
          </div>
        )}

        <div style={{ fontWeight: 700, fontSize: '10pt', marginBottom: '4mm', paddingBottom: '2mm', borderBottom: '1.5pt solid #1A1916', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Quotation Details
        </div>

        {/* ── ITEMS TABLE ── */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', marginBottom: '6mm' }}>
          <thead>
            <tr style={{ background: '#F5F4F0' }}>
              <QTH wide>Item Description</QTH>
              <QTH right>Quantity</QTH>
              <QTH right>Unit Price</QTH>
              <QTH right>Total (INR)</QTH>
            </tr>
          </thead>

          <tbody>
            {entries.length > 0 ? (
              entries.map((entry, i) => {
                const amt = parseFloat(entry.amount) || (parseFloat(entry.quantity) * parseFloat(entry.rate)) || 0
                return (
                  <tr key={entry.id || i} className="no-break" style={{ borderBottom: '0.5pt solid #DDDBD4' }}>
                    <td style={{ padding: '8pt', lineHeight: 1.6 }}>{entry.description}</td>
                    <td style={{ padding: '8pt', textAlign: 'right' }}>{entry.quantity} {entry.unit || ''}</td>
                    <td style={{ padding: '8pt', textAlign: 'right' }}>{formatINR(entry.rate)}</td>
                    <td style={{ padding: '8pt', textAlign: 'right', fontWeight: 600 }}>{formatINR(amt)}</td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={4} style={{ padding: '20pt', textAlign: 'center', color: '#999', fontStyle: 'italic' }}>No items added yet.</td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr className="no-break" style={{ borderTop: '1pt solid #1A1916' }}>
              <td style={{ padding: '10pt 8pt', fontSize: '8.5pt', color: '#666', fontStyle: 'italic' }}>
                {notes ? `NOTE: ${notes}` : ''}
              </td>
              <td colSpan={2} style={{ padding: '10pt 8pt 4pt', textAlign: 'right', fontWeight: 600 }}>Subtotal:</td>
              <td style={{ padding: '10pt 8pt 4pt', textAlign: 'right' }}>{formatINR(subtotal)}</td>
            </tr>
            <tr className="no-break">
              <td />
              <td colSpan={2} style={{ padding: '4pt 8pt', textAlign: 'right', fontWeight: 600 }}>GST ({gstPercent}%):</td>
              <td style={{ padding: '4pt 8pt', textAlign: 'right' }}>{formatINR(totalGst)}</td>
            </tr>
            <tr className="no-break" style={{ background: '#F5F4F0' }}>
              <td />
              <td colSpan={2} style={{ padding: '10pt 8pt', textAlign: 'right', fontWeight: 700, fontSize: '11pt' }}>Grand Total:</td>
              <td style={{ padding: '10pt 8pt', textAlign: 'right', fontWeight: 700, fontSize: '11pt', borderTop: '1.5pt solid #1A1916' }}>{formatINR(grandTotal)}</td>
            </tr>
          </tfoot>
        </table>

        {/* ── SIGNATURE ── */}
        <table className="no-break" style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #1A1916', fontSize: '9pt', marginTop: '20pt' }}>
          <tbody>
            <tr>
              <td style={{ padding: '20pt 12pt', width: '50%', borderRight: '1px solid #1A1916', verticalAlign: 'bottom' }}>
                <div style={{ marginBottom: '5pt', color: '#777' }}>Authorized Signature</div>
                <div style={{ borderBottom: '1px solid #000', width: '150pt' }}></div>
              </td>
              <td style={{ padding: '20pt 12pt', verticalAlign: 'bottom' }}>
                <div style={{ marginBottom: '5pt', color: '#777' }}>Date</div>
                <div style={{ borderBottom: '1px solid #000', width: '150pt' }}></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
})

export default QuotationTemplate

// ── Helpers ─────────────────────────────────────────────────

function QTH({ children, right, wide }) {
  return (
    <th style={{ 
      padding: '8pt', 
      textAlign: right ? 'right' : 'left', 
      fontWeight: 700, 
      fontSize: '9pt', 
      borderBottom: '1.5pt solid #1A1916', 
      minWidth: wide ? '180pt' : undefined,
      color: '#1A1916'
    }}>
      {children}
    </th>
  )
}

function MetaRow({ label, value }) {
  return (
    <tr>
      <td style={{ padding: '2pt 12pt 2pt 0', color: '#666', textAlign: 'right' }}>{label}:</td>
      <td style={{ padding: '2pt 0', fontWeight: 600, color: '#1A1916' }}>{value}</td>
    </tr>
  )
}
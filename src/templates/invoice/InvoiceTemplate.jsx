import { forwardRef } from 'react'
import { formatINR, formatDate } from '../../utils/formatCurrency'
import { amountToWords } from '../../utils/amountToWords'
import { calcSubtotal, calcGST } from '../../utils/gstCalculations'
import { DEFAULT_HSN_SAC } from '../../constants/gstRates'

const InvoiceTemplate = forwardRef(function InvoiceTemplate(
  { entries = [], project, client, company, docNumber, docDate, placeOfSupply = 'Uttar Pradesh', gstPercent = 18 },
  ref
) {
  const subtotal = calcSubtotal(entries)
  const { cgst, sgst, totalGst, grandTotal, roundOff } = calcGST(subtotal, gstPercent)

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          body { margin: 0; }
          thead  { display: table-header-group; }
          tfoot  { display: table-footer-group; }
          .no-break { page-break-inside: avoid; break-inside: avoid; }
        }
      `}</style>

      <div
        ref={ref}
        id="print-area"
        style={{ 
          width: '210mm', 
          minHeight: '297mm', 
          background: '#fff', 
          fontFamily: 'IBM Plex Sans, sans-serif', 
          fontSize: '9.5pt', 
          color: '#1A1916', 
          padding: '12mm 14mm', // Adjusted padding for A4 safety
          boxSizing: 'border-box',
          margin: '0 auto'
        }}
      >
        {/* ── TOP LABEL ── */}
        <div style={{ textAlign: 'right', fontSize: '8pt', fontWeight: 600, marginBottom: '2mm', letterSpacing: '0.04em', color: '#777' }}>
          TAX INVOICE — Original for Customer
        </div>

        {/* ── COMPANY HEADER ── */}
        <div className="no-break" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '6mm', marginBottom: '6mm', borderBottom: '1.5pt solid #1A1916' }}>
          <div style={{ flex: 1 }}>
            {company?.logo_url && (
              <img 
                src={company.logo_url} 
                alt="Logo" 
                style={{ 
                  height: '90pt', // Match your Quotation template size
                  marginBottom: '8pt', 
                  display: 'block',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0px 1px 1px rgba(0,0,0,0.05))' 
                }} 
              />
            )}
            <div style={{ fontWeight: 700, fontSize: '12pt', color: '#1A1916' }}>{company?.company_name || 'Craftslab Interiors'}</div>
            <div style={{ fontSize: '8.5pt', color: '#444', lineHeight: 1.6, marginTop: '2pt', maxWidth: '280pt' }}>
              {company?.address || 'D-20, Adarsh Nagar Colony, Mahmoorganj, Varanasi 221010'}
            </div>
            <div style={{ marginTop: '4pt' }}>
              {company?.gstin  && <div style={{ fontSize: '8.5pt', color: '#444' }}>GSTIN: <span style={{ fontWeight: 600 }}>{company.gstin}</span></div>}
              {company?.email  && <div style={{ fontSize: '8.5pt', color: '#444' }}>Email: {company.email}</div>}
              {company?.phone  && <div style={{ fontSize: '8.5pt', color: '#444' }}>Phone: {company.phone}</div>}
            </div>
          </div>
          
          <div style={{ textAlign: 'right', minWidth: '130pt', paddingTop: '4pt' }}>
            <table style={{ fontSize: '9pt', marginLeft: 'auto', borderCollapse: 'collapse' }}>
              <tbody>
                <MetaRow label="Invoice #"       value={docNumber || '—'} bold />
                <MetaRow label="Date"            value={formatDate(docDate) || formatDate(new Date().toISOString())} />
                <MetaRow label="Place of Supply" value={`[UP] – ${placeOfSupply}`} />
              </tbody>
            </table>
          </div>
        </div>

        {/* ── BILL TO / SHIP TO ── */}
        <div className="no-break" style={{ display: 'flex', gap: '12mm', marginBottom: '8mm' }}>
          <AddressBlock label="Bill To" client={client} />
          <AddressBlock label="Ship To" client={client} />
        </div>

        {/* ── ITEMS TABLE ── */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8.5pt' }}>
          <thead>
            <tr style={{ background: '#F5F4F0', borderTop: '1pt solid #1A1916', borderBottom: '1pt solid #1A1916' }}>
              <ITH center narrow>#</ITH>
              <ITH wide>Item &amp; Description</ITH>
              <ITH center>HSN/SAC</ITH>
              <ITH center>Tax%</ITH>
              <ITH right>Qty.</ITH>
              <ITH right>Rate</ITH>
              <ITH right>Amount</ITH>
            </tr>
          </thead>

          <tbody>
            {entries.map((entry, i) => {
              const amt = parseFloat(entry.amount) || (parseFloat(entry.quantity) * parseFloat(entry.rate)) || 0
              return (
                <tr
                  key={entry.id || i}
                  className="no-break"
                  style={{ borderBottom: '0.5pt solid #DDDBD4' }}
                >
                  <td style={{ padding: '6pt', textAlign: 'center', verticalAlign: 'top' }}>{i + 1}</td>
                  <td style={{ padding: '6pt', lineHeight: 1.5, maxWidth: '210pt' }}>
                    {entry.description?.includes('\n') ? (
                      <>
                        <div style={{ fontWeight: 600, color: '#1A1916' }}>{entry.description.split('\n')[0]}</div>
                        <div style={{ color: '#555', marginTop: '2pt', fontSize: '8pt' }}>{entry.description.split('\n').slice(1).join('\n')}</div>
                      </>
                    ) : (
                      <div style={{ fontWeight: 500 }}>{entry.description}</div>
                    )}
                  </td>
                  <td style={{ padding: '6pt', textAlign: 'center', verticalAlign: 'top' }}>{entry.hsn_sac || DEFAULT_HSN_SAC}</td>
                  <td style={{ padding: '6pt', textAlign: 'center', verticalAlign: 'top' }}>{entry.tax_percent ?? gstPercent}%</td>
                  <td style={{ padding: '6pt', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>{entry.quantity}</td>
                  <td style={{ padding: '6pt', textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>{formatINR(entry.rate)}</td>
                  <td style={{ padding: '6pt', textAlign: 'right', verticalAlign: 'top', fontWeight: 600, whiteSpace: 'nowrap' }}>{formatINR(amt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* ── TOTALS BOX ── */}
        <div className="no-break">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4mm', marginBottom: '3mm' }}>
            <table style={{ fontSize: '9pt', borderCollapse: 'collapse', minWidth: '180pt', border: '0.5pt solid #DDDBD4' }}>
              <tbody>
                <TotalRow label="Taxable Amount" value={formatINR(subtotal)} />
                <TotalRow label={`CGST (${gstPercent / 2}%)`} value={formatINR(cgst)} />
                <TotalRow label={`SGST (${gstPercent / 2}%)`} value={formatINR(sgst)} />
                <TotalRow label="Round Off" value={roundOff !== 0 ? formatINR(roundOff) : '₹0.00'} />
                <TotalRow label="Total" value={formatINR(grandTotal)} bold />
              </tbody>
            </table>
          </div>

          <div style={{ fontSize: '8.5pt', padding: '6pt 10pt', border: '0.5pt solid #DDDBD4', marginBottom: '6mm', background: '#FAFAF8', borderRadius: '2pt' }}>
            <span style={{ fontWeight: 600 }}>Amount Chargeable (in Words): </span>
            <span style={{ textTransform: 'capitalize' }}>{amountToWords(grandTotal)}</span>
            <span style={{ color: '#777', marginLeft: '4pt' }}>E &amp; O.E</span>
          </div>

          {/* HSN Tax Summary */}
          <div style={{ marginBottom: '8mm' }}>
            <div style={{ fontWeight: 700, fontSize: '8pt', marginBottom: '2mm', textTransform: 'uppercase', color: '#777' }}>Tax Summary</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8pt' }}>
              <thead>
                <tr style={{ background: '#F5F4F0', border: '0.5pt solid #DDDBD4' }}>
                  {['HSN/SAC', 'Taxable Value', 'CGST Rate', 'CGST Amt', 'SGST Rate', 'SGST Amt', 'Total Tax'].map(h => (
                    <th key={h} style={{ padding: '4pt 6pt', textAlign: h === 'HSN/SAC' ? 'left' : 'right', fontWeight: 600, border: '0.5pt solid #DDDBD4' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '0.5pt solid #DDDBD4' }}>
                  <td style={{ padding: '4pt 6pt' }}>{DEFAULT_HSN_SAC}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(subtotal)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{gstPercent / 2}%</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(cgst)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{gstPercent / 2}%</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(sgst)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right', fontWeight: 600 }}>{formatINR(totalGst)}</td>
                </tr>
                <tr style={{ background: '#F5F4F0', fontWeight: 700, borderTop: '1pt solid #1A1916' }}>
                  <td style={{ padding: '4pt 6pt' }}>TOTAL</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(subtotal)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>—</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(cgst)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>—</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(sgst)}</td>
                  <td style={{ padding: '4pt 6pt', textAlign: 'right' }}>{formatINR(totalGst)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Authorised Signatory */}
          <div style={{ textAlign: 'right', marginTop: '12mm' }}>
            <div style={{ fontSize: '8.5pt', color: '#555' }}>for <span style={{ fontWeight: 600, color: '#1A1916' }}>{company?.company_name || 'Craftslab Interiors'}</span></div>
            <div style={{ marginTop: '18mm', fontSize: '9pt', fontWeight: 700, borderTop: '1pt solid #DDDBD4', display: 'inline-block', paddingTop: '4pt', minWidth: '140pt' }}>
              Authorised Signatory
            </div>
          </div>
        </div>
      </div>
    </>
  )
})

export default InvoiceTemplate

// ── Helpers ─────────────────────────────────────────────────

function MetaRow({ label, value, bold }) {
  return (
    <tr>
      <td style={{ padding: '2pt 10pt 2pt 0', color: '#777', textAlign: 'right', whiteSpace: 'nowrap', fontSize: '8.5pt' }}>{label}:</td>
      <td style={{ padding: '2pt 0', fontWeight: bold ? 700 : 600, whiteSpace: 'nowrap', fontSize: bold ? '11pt' : '9pt', color: '#1A1916' }}>{value}</td>
    </tr>
  )
}

function AddressBlock({ label, client }) {
  return (
    <div style={{ flex: 1, padding: '8pt', border: '0.5pt solid #DDDBD4', borderRadius: '4pt' }}>
      <div style={{ fontSize: '7.5pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#777', marginBottom: '4pt' }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: '10pt', color: '#1A1916' }}>{client?.client_name || '—'}</div>
      {client?.address && <div style={{ fontSize: '8.5pt', color: '#444', lineHeight: 1.5, marginTop: '3pt' }}>{client.address}</div>}
      {client?.gstin   && <div style={{ fontSize: '8.5pt', color: '#444', marginTop: '2pt' }}>GSTIN: <span style={{ fontWeight: 600 }}>{client.gstin}</span></div>}
    </div>
  )
}

function ITH({ children, right, center, wide, narrow }) {
  return (
    <th style={{ 
      padding: '6pt', 
      textAlign: center ? 'center' : right ? 'right' : 'left', 
      fontWeight: 700, 
      fontSize: '8.5pt', 
      border: '0.5pt solid #DDDBD4', 
      minWidth: wide ? '150pt' : narrow ? '25pt' : undefined,
      color: '#1A1916'
    }}>
      {children}
    </th>
  )
}

function TotalRow({ label, value, bold }) {
  return (
    <tr style={{ borderBottom: '0.5pt solid #DDDBD4' }}>
      <td style={{ padding: '5pt 10pt', fontWeight: bold ? 700 : 500, fontSize: bold ? '10.5pt' : '9pt', color: bold ? '#1A1916' : '#555', whiteSpace: 'nowrap' }}>{label}</td>
      <td style={{ padding: '5pt 10pt', textAlign: 'right', fontWeight: bold ? 700 : 500, fontSize: bold ? '10.5pt' : '9pt', whiteSpace: 'nowrap', color: '#1A1916' }}>{value}</td>
    </tr>
  )
}
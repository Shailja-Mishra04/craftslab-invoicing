import { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { useProject } from '../hooks/useProjects'
import { useDocuments } from '../hooks/useDocuments'
import { formatINR, formatDate } from '../utils/formatCurrency'
import { DOCUMENT_LABELS } from '../constants/documentTypes'
import Loader from '../components/common/Loader'
import { FileText, X, Eye } from 'lucide-react'

export default function DocumentsPage() {
  const { activeProjectId } = useAppStore()
  const { project, loading: projLoading } = useProject(activeProjectId)
  const { documents, loading: docLoading } = useDocuments(activeProjectId)
  
  const [selectedDoc, setSelectedDoc] = useState(null)

  if (projLoading || docLoading) return <Loader text="Loading documents..." />

  return (
    <div style={{ position: 'relative', fontFamily: 'sans-serif' }}>
      {/* ── Header ── */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>Document History</h1>
        <div style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
          {project?.project_name} — all saved snapshots are immutable
        </div>
      </div>

      {documents.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '64px 24px', 
          color: '#888', 
          fontSize: '15px', 
          border: '1px solid #000', 
          maxWidth: '600px', 
          margin: '40px auto',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          No snapshots saved yet.<br />
          Go to Quotation or Invoice and click <strong>Save Snapshot</strong> to create one.
        </div>
      ) : (
        <div style={{ border: '1px solid #000', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#000', color: '#fff' }}>
                {['Document #', 'Type', 'Generated On', 'Total Amount', ''].map(h => (
                  <th key={h} style={{ 
                    padding: '16px 14px', 
                    textAlign: 'left', 
                    fontSize: '12px', 
                    fontWeight: 600, 
                    textTransform: 'uppercase', 
                    letterSpacing: '0.1em' 
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documents.map(doc => (
                <tr key={doc.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '16px 14px' }}>
                    <button 
                      onClick={() => setSelectedDoc(doc)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px', 
                        background: 'none', 
                        border: 'none', 
                        padding: 0, 
                        cursor: 'pointer', 
                        textAlign: 'left' 
                      }}
                    >
                      <FileText size={16} style={{ color: '#000' }} />
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#000', textDecoration: 'underline' }}>
                        {doc.document_number}
                      </span>
                    </button>
                  </td>
                  <td style={{ padding: '16px 14px' }}>
                    <span style={{
                      display: 'inline-block', 
                      padding: '4px 10px', 
                      fontSize: '11px', 
                      fontWeight: 700,
                      background: '#eee', 
                      color: '#000',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {DOCUMENT_LABELS[doc.document_type]}
                    </span>
                  </td>
                  <td style={{ padding: '16px 14px', color: '#666' }}>
                    {formatDate(doc.generated_on)}
                  </td>
                  <td style={{ padding: '16px 14px', fontWeight: 700 }}>
                    {formatINR(doc.total_amount)}
                  </td>
                  <td style={{ padding: '16px 14px', textAlign: 'right' }}>
                    <button onClick={() => setSelectedDoc(doc)} style={{ background: 'none', border: 'none', color: '#000', cursor: 'pointer' }}>
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- PREVIEW MODAL --- */}
      {selectedDoc && (
        <div style={{ 
          position: 'fixed', 
          inset: 0, 
          background: 'rgba(0,0,0,0.8)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 2000, 
          padding: '20px',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{ 
            background: '#fff', 
            width: '100%', 
            maxWidth: '900px', 
            maxHeight: '85vh', 
            border: '2px solid #000',
            display: 'flex', 
            flexDirection: 'column',
            boxShadow: '20px 20px 0px rgba(0,0,0,0.2)'
          }}>
            
            {/* Modal Header */}
            <div style={{ 
              padding: '24px', 
              borderBottom: '2px solid #000', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              background: '#fff'
            }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>{selectedDoc.document_number}</h2>
                <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0', textTransform: 'uppercase', fontWeight: 600 }}>
                  SNAPSHOT: {formatDate(selectedDoc.generated_on)}
                </p>
              </div>
              <button 
                onClick={() => setSelectedDoc(null)} 
                style={{ background: '#000', border: 'none', cursor: 'pointer', color: '#fff', padding: '8px' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #000' }}>
                    <th style={{ textAlign: 'left', padding: '12px 8px', textTransform: 'uppercase', fontSize: '12px' }}>Description</th>
                    <th style={{ textAlign: 'right', padding: '12px 8px', textTransform: 'uppercase', fontSize: '12px' }}>Qty</th>
                    <th style={{ textAlign: 'right', padding: '12px 8px', textTransform: 'uppercase', fontSize: '12px' }}>Rate</th>
                    <th style={{ textAlign: 'right', padding: '12px 8px', textTransform: 'uppercase', fontSize: '12px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedDoc.snapshot_json?.entries || []).map((item, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '16px 8px', fontWeight: 500 }}>{item.description}</td>
                      <td style={{ textAlign: 'right', padding: '16px 8px' }}>{item.quantity} {item.unit}</td>
                      <td style={{ textAlign: 'right', padding: '16px 8px' }}>{formatINR(item.rate)}</td>
                      <td style={{ textAlign: 'right', padding: '16px 8px', fontWeight: 700 }}>{formatINR(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div style={{ 
              padding: '24px', 
              borderTop: '2px solid #000', 
              textAlign: 'right', 
              background: '#f9f9f9',
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '12px'
            }}>
               <span style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', color: '#666' }}>Total Amount:</span>
               <span style={{ fontSize: '24px', fontWeight: 800 }}>{formatINR(selectedDoc.total_amount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
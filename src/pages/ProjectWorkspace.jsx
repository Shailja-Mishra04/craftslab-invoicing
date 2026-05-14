import { useAppStore } from '../store/appStore'
import { TABS, TAB_IDS } from '../constants/tabs'
import QuotationPage  from './QuotationPage'
import InvoicePage    from './InvoicePage'
import DocumentsPage  from './DocumentsPage'

export default function ProjectWorkspace() {
  const { activeProjectId, activeTab, setActiveTab } = useAppStore()

  // Logic remains identical: Check for activeProjectId
  if (!activeProjectId) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '65vh', 
        gap: '16px', 
        color: '#000',
        fontFamily: 'sans-serif'
      }}>
        <div style={{ 
          fontSize: '32px', 
          fontWeight: '700', 
          letterSpacing: '-0.02em' 
        }}>
          No project selected
        </div>
        <div style={{ 
          fontSize: '16px', 
          color: '#666',
          maxWidth: '400px',
          textAlign: 'center',
          lineHeight: '1.5'
        }}>
          Select or create a project from the sidebar to get started with your workspace.
        </div>
      </div>
    )
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      {/* Tab bar: Clean monochrome design */}
      <div style={{ 
        display: 'flex', 
        gap: '40px', 
        borderBottom: '1px solid #000', 
        marginBottom: '32px' 
      }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '12px 0',
              fontSize: '16px', // Increased font size
              fontWeight: activeTab === tab.id ? '700' : '400',
              color: activeTab === tab.id ? '#000' : '#a0a0a0',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #000' : '3px solid transparent',
              cursor: 'pointer',
              marginBottom: '-1px',
              transition: 'all 0.2s ease',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area: Logic for page switching is preserved */}
      <div style={{ color: '#000' }}>
        {activeTab === TAB_IDS.QUOTATION && <QuotationPage />}
        {activeTab === TAB_IDS.INVOICE   && <InvoicePage />}
        {activeTab === TAB_IDS.DOCUMENTS && <DocumentsPage />}
      </div>
    </div>
  )
}
import { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { useProjects } from '../../hooks/useProjects'
import { PROJECT_STATUS } from '../../constants/documentTypes'
import { TAB_IDS } from '../../constants/tabs'
import { Plus, ChevronRight, Settings, X, Menu } from 'lucide-react'
import NewProjectModal from '../forms/NewProjectModal'
import Loader from '../common/Loader'

export default function Sidebar() {
  const {
    activeProjectId, setActiveProjectId,
    setActiveTab,
    sidebarOpen, toggleSidebar,
  } = useAppStore()

  const { projects, loading, reload } = useProjects()
  const [showArchived, setShowArchived] = useState(false)
  const [showNewProject, setShowNewProject] = useState(false)

  const active = projects.filter(p => p.status === PROJECT_STATUS.ACTIVE)
  const archived = projects.filter(p => p.status === PROJECT_STATUS.ARCHIVED)

  function selectProject(id) {
    setActiveProjectId(id)
    setActiveTab(TAB_IDS.QUOTATION)
    // Only auto-close on mobile
    if (window.innerWidth < 768) toggleSidebar()
  }

  function openSettings() {
    setActiveProjectId(null)
    setActiveTab(TAB_IDS.SETTINGS)
    if (window.innerWidth < 768) toggleSidebar()
  }

  return (
    <>
      {/* Mobile Overlay - Only visible when sidebar is open on small screens */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}
          onClick={toggleSidebar}
        />
      )}

      {/* Desktop Toggle Trigger - Floating button when sidebar is closed */}
      {!sidebarOpen && (
        <button 
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '24px',
            zIndex: 50,
            background: '#000',
            color: '#fff',
            padding: '12px',
            border: '2px solid #000',
            cursor: 'pointer',
            boxShadow: '4px 4px 0px rgba(0,0,0,0.2)'
          }}
        >
          <Menu size={20} />
        </button>
      )}

      <aside
        style={{ 
          background: '#fff', 
          color: '#000', 
          width: sidebarOpen ? '260px' : '0px', // Collapse width
          flexShrink: 0,
          borderRight: sidebarOpen ? '2px solid #000' : '0px solid #000',
          visibility: sidebarOpen ? 'visible' : 'hidden', // Hide content when collapsed
          transition: 'width 0.2s ease, transform 0.2s ease'
        }}
        className={`fixed top-0 left-0 h-full z-50 flex flex-col md:relative ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div style={{ width: '260px', display: 'flex', flexDirection: 'column', h: '100%', height: '100%' }}>
          {/* --- Brand --- */}
          <div style={{ borderBottom: '2px solid #000', padding: '24px 16px' }} className="flex items-center justify-between">
            <div>
              <div style={{ fontFamily: 'monospace', fontSize: '16px', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                CRAFTSLAB
              </div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Interiors</div>
            </div>
            <button onClick={toggleSidebar} style={{ color: '#000', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* --- Action Area --- */}
          <div style={{ padding: '16px' }}>
            <button
              onClick={() => setShowNewProject(true)}
              className="w-full flex items-center justify-center gap-2"
              style={{ 
                padding: '12px', 
                fontSize: '13px', 
                fontWeight: 800,
                textTransform: 'uppercase',
                background: '#000', 
                color: '#fff', 
                border: '2px solid #000', 
                cursor: 'pointer',
                boxShadow: '4px 4px 0px rgba(0,0,0,0.1)' 
              }}
            >
              <Plus size={16} strokeWidth={3} />
              New Project
            </button>
          </div>

          {/* --- Project List --- */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 16px' }}>
            <SectionLabel>Active Projects</SectionLabel>
            
            {loading && <div style={{ padding: '20px' }}><Loader text="Loading..." /></div>}
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {active.map(p => (
                <ProjectItem 
                  key={p.id} 
                  project={p} 
                  isActive={activeProjectId === p.id} 
                  onClick={() => selectProject(p.id)} 
                />
              ))}
            </div>

            {archived.length > 0 && (
              <>
                <button
                  onClick={() => setShowArchived(v => !v)}
                  className="flex items-center gap-1 w-full text-left"
                  style={{ marginTop: '24px', padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}
                >
                  <ChevronRight size={14} style={{ transform: showArchived ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
                  Archived ({archived.length})
                </button>
                {showArchived && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                    {archived.map(p => (
                      <ProjectItem key={p.id} project={p} isActive={activeProjectId === p.id} onClick={() => selectProject(p.id)} dimmed />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* --- Footer Settings --- */}
          <div style={{ borderTop: '2px solid #000', padding: '12px' }}>
            <button
              onClick={openSettings}
              style={{ 
                padding: '12px', 
                fontSize: '14px', 
                fontWeight: 700, 
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                background: activeProjectId === null ? '#f0f0f0' : 'transparent', 
                border: activeProjectId === null ? '1px solid #000' : 'none', 
                cursor: 'pointer', 
                color: '#000' 
              }}
            >
              <Settings size={18} />
              Settings
            </button>
          </div>
        </div>
      </aside>

      {showNewProject && (
        <NewProjectModal
          onClose={() => setShowNewProject(false)}
          onCreated={() => { reload(); setShowNewProject(false) }}
        />
      )}
    </>
  )
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#000', padding: '12px 8px 8px', opacity: 0.5 }}>
      {children}
    </div>
  )
}

function ProjectItem({ project, isActive, onClick, dimmed }) {
  return (
    <button
      onClick={onClick}
      style={{ 
        display: 'block', 
        width: '100%', 
        padding: '12px 10px', 
        textAlign: 'left',
        background: isActive ? '#000' : 'transparent', 
        border: isActive ? '1px solid #000' : '1px solid transparent', 
        cursor: 'pointer',
        transition: 'all 0.1s ease'
      }}
    >
      <div style={{ fontSize: '14px', fontWeight: 800, color: isActive ? '#fff' : (dimmed ? '#999' : '#000'), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
        {project.project_name}
      </div>
      <div style={{ fontSize: '11px', fontWeight: 600, color: isActive ? '#ccc' : '#666', marginTop: '2px' }}>
        {project.project_code}
      </div>
    </button>
  )
}
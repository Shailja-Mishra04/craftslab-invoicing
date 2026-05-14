import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X } from 'lucide-react'
import {
  getClients, createClient, createProject,
  getNextClientCode, getNextProjectCode,
} from '../../services/supabaseService'
import Button from '../common/Button'
import Input  from '../common/Input'

export default function NewProjectModal({ onClose, onCreated }) {
  const [clients,     setClients]     = useState([])
  const [clientMode,  setClientMode]  = useState('existing')
  const [submitting,  setSubmitting]  = useState(false)
  const [serverError, setServerError] = useState(null)

  const { register, handleSubmit, formState: { errors } } = useForm()

  useEffect(() => {
    getClients().then(setClients).catch(console.error)
  }, [])

  async function onSubmit(values) {
    setSubmitting(true)
    setServerError(null)
    try {
      let clientId = values.client_id

      if (clientMode === 'new') {
        const clientCode = await getNextClientCode()
        const newClient  = await createClient({
          client_code: clientCode,
          client_name: values.new_client_name,
          phone:       values.new_client_phone   || null,
          address:     values.new_client_address || null,
          gstin:       values.new_client_gstin   || null,
        })
        clientId = newClient.id
      }

      const projectCode = await getNextProjectCode()
      await createProject({
        client_id:    clientId,
        project_code: projectCode,
        project_name: values.project_name,
        status:       'active',
      })

      onCreated()
    } catch (e) {
      setServerError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }} // Darker backdrop for focus
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        style={{ 
          width: '100%', 
          maxWidth: '440px', 
          background: '#ffffff', // Solid white surface
          border: '1px solid #000000', // Black border
          borderRadius: '10px', 
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          color: '#000000' // Black text
        }}
      >
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '16px 20px', 
          borderBottom: '1px solid #e5e5e5' 
        }}>
          <span style={{ fontSize: '15px', fontWeight: 600 }}>New Project</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#000000' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input
            label="Project Name"
            placeholder="e.g. IUCTE Guard Room Construction"
            error={errors.project_name?.message}
            {...register('project_name', { required: 'Project name is required' })}
            style={{ color: '#000000' }}
          />

          {/* Client toggle */}
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#000000', marginBottom: '8px' }}>Client</div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
              {['existing', 'new'].map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setClientMode(m)}
                  style={{
                    padding: '6px 14px', 
                    borderRadius: '6px', 
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    background: clientMode === m ? '#000000' : '#ffffff',
                    color:      clientMode === m ? '#ffffff' : '#000000',
                    border:     '1px solid #000000',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {m === 'existing' ? 'Existing Client' : '+ New Client'}
                </button>
              ))}
            </div>

            {clientMode === 'existing' ? (
              <div>
                <select
                  {...register('client_id', { required: 'Please select a client' })}
                  style={{ 
                    width: '100%', 
                    padding: '8px 10px', 
                    border: `1px solid ${errors.client_id ? '#ef4444' : '#000000'}`, 
                    borderRadius: '6px', 
                    fontSize: '13px', 
                    background: '#ffffff', 
                    color: '#000000', 
                    outline: 'none' 
                  }}
                >
                  <option value="">Select a client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.client_name} ({c.client_code})</option>
                  ))}
                </select>
                {errors.client_id && <span style={{ fontSize: '11px', color: '#ef4444' }}>{errors.client_id.message}</span>}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Input label="Client Name" placeholder="Company or person name" error={errors.new_client_name?.message}
                  {...register('new_client_name', { required: clientMode === 'new' ? 'Required' : false })} />
                <Input label="Phone" placeholder="+91 XXXXX XXXXX" {...register('new_client_phone')} />
                <Input label="Address" placeholder="Full address" multiline rows={2} {...register('new_client_address')} />
                <Input label="GSTIN" placeholder="Optional" {...register('new_client_gstin')} />
              </div>
            )}
          </div>

          {serverError && (
            <div style={{ fontSize: '12px', color: '#ffffff', background: '#000000', padding: '10px', borderRadius: '6px' }}>
              {serverError}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
            <Button 
              variant="secondary" 
              onClick={onClose} 
              style={{ flex: 1, background: '#ffffff', color: '#000000', border: '1px solid #000000' }}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={submitting} 
              style={{ flex: 1, background: '#000000', color: '#ffffff', border: '1px solid #000000' }}
            >
              {submitting ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
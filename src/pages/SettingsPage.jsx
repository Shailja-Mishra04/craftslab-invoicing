import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAppStore } from '../store/appStore'
import { getCompanySettings, upsertCompanySettings } from '../services/supabaseService'
import { supabase } from '../lib/supabase'
import Input from '../components/common/Input'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'

export default function SettingsPage() {
  const { setCompanySettings } = useAppStore()
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()

  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [serverError, setServerError] = useState(null)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState('/logo.png') 

  useEffect(() => {
    getCompanySettings()
      .then(data => {
        if (data) {
          reset(data)
          if (data.logo_url) setLogoPreview(data.logo_url)
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [reset])

  function handleLogoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  async function onSubmit(values) {
    setServerError(null)
    try {
      let logo_url = values.logo_url || '/logo.png' 
      if (logoFile) {
        const ext = logoFile.name.split('.').pop()
        const path = `logos/company-logo-${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('assets')
          .upload(path, logoFile, { upsert: true })
        if (uploadError) throw new Error('Logo upload failed: ' + uploadError.message)
        const { data: urlData } = supabase.storage.from('assets').getPublicUrl(path)
        logo_url = urlData.publicUrl
      }
      const savedData = await upsertCompanySettings({ ...values, logo_url })
      setCompanySettings(savedData)
      setSaved(true)
      reset(savedData)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      setServerError(e.message)
    }
  }

  // Common wrapper for input groups to create "Boxes"
  const InputGroup = ({ children, label }) => (
    <div style={{ marginBottom: '24px' }}>
      <label style={{ 
        display: 'block', 
        fontSize: '13px', 
        fontWeight: '700', 
        textTransform: 'uppercase', 
        letterSpacing: '0.05em',
        marginBottom: '8px',
        color: '#000'
      }}>
        {label}
      </label>
      <div style={{ 
        border: '2px solid #000', 
        padding: '4px', // Space between border and input
        background: '#fff' 
      }}>
        {children}
      </div>
    </div>
  )

  if (loading) return <Loader text="Loading settings..." />

  return (
    <div style={{ maxWidth: '650px', fontFamily: 'sans-serif', paddingBottom: '60px' }}>
      {/* --- Header --- */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>Company Settings</h1>
        <div style={{ fontSize: '15px', color: '#666', marginTop: '6px' }}>
          Details updated here are reflected on all official documents.
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column' }}>
        
        {/* Logo Box */}
        <div style={{ border: '2px solid #000', padding: '24px', marginBottom: '32px', background: '#f9f9f9' }}>
          <div style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', marginBottom: '16px' }}>Brand Identity / Logo</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {logoPreview && (
              <img
                src={logoPreview}
                alt="Logo preview"
                style={{ 
                  height: '90px', 
                  border: '1px solid #000', 
                  padding: '10px',
                  background: '#fff' 
                }}
              />
            )}
            <div style={{ flex: 1 }}>
              <input
                type="file"
                accept="image/png,image/svg+xml,image/jpeg"
                onChange={handleLogoChange}
                style={{ fontSize: '14px', fontWeight: 600 }}
              />
              <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Recommended: PNG or SVG with transparent background.</p>
            </div>
          </div>
        </div>

        {/* Form Fields wrapped in Boxes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
          <div style={{ gridColumn: '1 / span 2' }}>
            <InputGroup label="Official Company Name">
               <Input border="none" {...register('company_name')} />
            </InputGroup>
          </div>

          <InputGroup label="GSTIN">
             <Input border="none" {...register('gstin')} />
          </InputGroup>

          <InputGroup label="Phone Number">
             <Input border="none" {...register('phone')} />
          </InputGroup>

          <div style={{ gridColumn: '1 / span 2' }}>
            <InputGroup label="Email Address">
               <Input border="none" {...register('email')} />
            </InputGroup>
          </div>

          <div style={{ gridColumn: '1 / span 2' }}>
            <InputGroup label="Registered Address">
               <Input border="none" multiline rows={3} {...register('address')} />
            </InputGroup>
          </div>

          <div style={{ gridColumn: '1 / span 2' }}>
            <InputGroup label="Bank Details (Account, IFSC, Branch)">
               <Input border="none" multiline rows={3} {...register('bank_details')} />
            </InputGroup>
          </div>
        </div>

        {serverError && (
          <div style={{ 
            fontSize: '14px', 
            fontWeight: 700,
            color: '#fff', 
            background: '#ff0000', 
            padding: '16px',
            marginBottom: '24px',
            border: '2px solid #000'
          }}>
            SYSTEM ERROR: {serverError}
          </div>
        )}

        {/* --- High Visibility Save Button --- */}
        <div style={{ marginTop: '20px' }}>
          <button 
            type="submit" 
            disabled={isSubmitting}
            style={{
              background: '#000',
              color: '#fff',
              border: '2px solid #000',
              padding: '18px 48px',
              fontSize: '15px',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              boxShadow: '8px 8px 0px rgba(0,0,0,0.1)',
              opacity: isSubmitting ? 0.7 : 1
            }}
          >
            {isSubmitting ? 'PROCESSING...' : saved ? '✓ SETTINGS UPDATED' : 'SAVE COMPANY SETTINGS'}
          </button>
        </div>
      </form>
    </div>
  )
}
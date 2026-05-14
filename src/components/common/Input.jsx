/**
 * Input — wraps <input> and <textarea> with consistent styling.
 * Pass multiline={true} to render a <textarea>.
 */
export default function Input({
  label,
  error,
  multiline = false,
  rows      = 3,
  className = '',
  style     = {},
  ...props
}) {
  const inputStyle = {
    width:       '100%',
    padding:     '7px 10px',
    border:      `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
    borderRadius: '6px',
    fontFamily:  'var(--font-sans)',
    fontSize:    '13px',
    background:  'var(--bg)',
    color:       'var(--text-primary)',
    outline:     'none',
    lineHeight:  '1.5',
    ...style,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {label && (
        <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      {multiline ? (
        <textarea rows={rows} style={{ ...inputStyle, resize: 'vertical' }} {...props} />
      ) : (
        <input style={inputStyle} {...props} />
      )}
      {error && (
        <span style={{ fontSize: '11px', color: 'var(--danger)' }}>{error}</span>
      )}
    </div>
  )
}
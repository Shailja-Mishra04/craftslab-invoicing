/**
 * Button variants:
 *   primary   — dark filled (main actions)
 *   secondary — bordered (cancel, secondary)
 *   ghost     — no border, subtle (icon actions)
 *   danger    — red ghost (delete)
 */
export default function Button({
  children,
  variant  = 'secondary',
  size     = 'md',
  disabled = false,
  onClick,
  type     = 'button',
  className = '',
  ...rest
}) {
  const base = {
    display:       'inline-flex',
    alignItems:    'center',
    gap:           '6px',
    fontFamily:    'var(--font-sans)',
    fontWeight:    400,
    cursor:        disabled ? 'not-allowed' : 'pointer',
    opacity:       disabled ? 0.55 : 1,
    border:        'none',
    borderRadius:  '6px',
    transition:    'background 0.1s, opacity 0.1s',
    whiteSpace:    'nowrap',
  }

  const sizes = {
    sm: { padding: '4px 10px', fontSize: '12px' },
    md: { padding: '7px 14px', fontSize: '13px' },
    lg: { padding: '9px 18px', fontSize: '14px' },
  }

  const variants = {
    primary: {
      background: 'var(--accent)',
      color:      '#fff',
    },
    secondary: {
      background: 'var(--surface)',
      color:      'var(--text-primary)',
      border:     '1px solid var(--border)',
    },
    ghost: {
      background: 'transparent',
      color:      'var(--text-secondary)',
    },
    danger: {
      background: 'transparent',
      color:      'var(--danger)',
    },
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
      className={className}
      {...rest}
    >
      {children}
    </button>
  )
}
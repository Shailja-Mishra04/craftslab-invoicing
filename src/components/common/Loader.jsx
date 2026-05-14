export default function Loader({ text = 'Loading...' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px', padding: '24px 0' }}>
      <svg width="16" height="16" viewBox="0 0 16 16" style={{ animation: 'spin 0.8s linear infinite' }}>
        <circle cx="8" cy="8" r="6" fill="none" stroke="var(--border-strong)" strokeWidth="2" />
        <path d="M8 2 A6 6 0 0 1 14 8" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {text}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
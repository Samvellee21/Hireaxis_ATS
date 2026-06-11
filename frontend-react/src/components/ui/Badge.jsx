const styles = {
  green:   { background: 'var(--green-bg)',   color: 'var(--green)' },
  red:     { background: 'var(--red-bg)',     color: 'var(--red)' },
  yellow:  { background: 'var(--amber-bg)',   color: 'var(--amber)' },
  amber:   { background: 'var(--amber-bg)',   color: 'var(--amber)' },
  blue:    { background: 'var(--blue-bg)',    color: 'var(--blue)' },
  purple:  { background: 'var(--accent-glow)',color: 'var(--accent2)' },
  orange:  { background: 'var(--orange-bg)',  color: 'var(--orange)' },
  default: { background: 'rgba(255,255,255,0.06)', color: 'var(--text2)' },
}

export default function Badge({ children, variant = 'default' }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap',
      ...styles[variant]
    }}>
      {children}
    </span>
  )
}

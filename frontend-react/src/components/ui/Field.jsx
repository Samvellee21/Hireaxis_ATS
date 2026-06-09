const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--bg3)', border: '1px solid var(--border)',
  borderRadius: 'var(--r-sm)', color: 'var(--text)',
  fontFamily: "'DM Sans',sans-serif", fontSize: 13, outline: 'none',
}

export function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>{label}</div>}
      {children}
    </div>
  )
}

export function Input({ label, ...props }) {
  return (
    <Field label={label}>
      <input style={inputStyle} {...props} />
    </Field>
  )
}

export function Select({ label, children, ...props }) {
  return (
    <Field label={label}>
      <select style={{ ...inputStyle, cursor: 'pointer' }} {...props}>{children}</select>
    </Field>
  )
}

export function Textarea({ label, ...props }) {
  return (
    <Field label={label}>
      <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }} {...props} />
    </Field>
  )
}

export function Row({ children, cols = 2 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 12 }}>
      {children}
    </div>
  )
}

export function ColSpan({ children }) {
  return <div style={{ gridColumn: '1 / -1' }}>{children}</div>
}

export const Btn = {
  primary: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--r-sm)', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, background: 'var(--accent)', color: '#fff', transition: 'all 0.15s', whiteSpace: 'nowrap' },
  ghost:   { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, background: 'var(--bg4)', color: 'var(--text2)', border: '1px solid var(--border)', transition: 'all 0.15s' },
  danger:  { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid rgba(255,79,114,0.2)', transition: 'all 0.15s' },
  amber:   { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, background: 'var(--amber-bg)', color: 'var(--amber)', border: '1px solid rgba(245,158,11,0.2)', transition: 'all 0.15s' },
}

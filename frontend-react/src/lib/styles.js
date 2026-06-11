export const input = 'w-full px-3 py-2 text-[13px] rounded-[var(--r-sm)] outline-none transition-colors'

export const label = 'block text-[12px] font-medium mb-1.5'

export const card = {
  background: 'var(--bg2)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--r)',
}

export const btnPrimary = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  padding: '8px 16px', borderRadius: 'var(--r-sm)', border: 'none', cursor: 'pointer',
  fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500,
  background: 'var(--accent)', color: '#fff', transition: 'all 0.15s', whiteSpace: 'nowrap',
}

export const btnGhost = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '8px 16px', borderRadius: 'var(--r-sm)', cursor: 'pointer',
  fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500,
  background: 'var(--bg4)', color: 'var(--text2)', border: '1px solid var(--border)', transition: 'all 0.15s',
}

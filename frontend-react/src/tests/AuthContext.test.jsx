import { render, screen, waitFor, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AuthProvider, useAuth } from '../context/AuthContext'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

function Consumer() {
  const { user, loading } = useAuth()
  if (loading) return <div>loading</div>
  return <div>{user ? `user:${user.name}` : 'no-user'}</div>
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('AuthContext', () => {
  it('shows no-user when no token', async () => {
    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.queryByText('loading')).not.toBeInTheDocument())
    expect(screen.getByText('no-user')).toBeInTheDocument()
  })

  it('verifies token via /auth/me on mount', async () => {
    localStorage.setItem('ats_token', 'tok')
    api.get.mockResolvedValueOnce({ data: { id: '1', name: 'Alice', role: 'admin', email: 'a@b.com' } })
    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.getByText('user:Alice')).toBeInTheDocument())
    expect(api.get).toHaveBeenCalledWith('/auth/me')
  })

  it('clears token when /auth/me returns 401', async () => {
    localStorage.setItem('ats_token', 'bad')
    api.get.mockRejectedValueOnce({ response: { status: 401 } })
    render(<AuthProvider><Consumer /></AuthProvider>)
    await waitFor(() => expect(screen.getByText('no-user')).toBeInTheDocument())
    expect(localStorage.getItem('ats_token')).toBeNull()
  })
})

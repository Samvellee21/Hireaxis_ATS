import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import Login from '../pages/Login'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (actual) => {
  const mod = await actual()
  return { ...mod, useNavigate: () => mockNavigate }
})

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: null })
})

function App() {
  return (
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider><Login /></AuthProvider>
    </MemoryRouter>
  )
}

describe('Login page', () => {
  it('renders email and password fields', () => {
    render(<App />)
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/••••/)).toBeInTheDocument()
  })

  it('shows error on bad credentials', async () => {
    api.post.mockRejectedValueOnce({ response: { status: 401 } })
    render(<App />)
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByPlaceholderText(/••••/), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument())
  })

  it('navigates to / on successful login', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'tok', name: 'Alice', role: 'admin', user_id: '1' } })
    render(<App />)
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByPlaceholderText(/••••/), { target: { value: 'pass' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/'))
  })

  it('stores token in localStorage after login', async () => {
    api.post.mockResolvedValueOnce({ data: { access_token: 'mytoken', name: 'Bob', role: 'recruiter', user_id: '2' } })
    render(<App />)
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'b@c.com' } })
    fireEvent.change(screen.getByPlaceholderText(/••••/), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(localStorage.getItem('ats_token')).toBe('mytoken'))
  })
})

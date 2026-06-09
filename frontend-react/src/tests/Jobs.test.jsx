import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Jobs from '../pages/Jobs'
import api from '../lib/api'

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: '1', name: 'Admin', role: 'admin' }, loading: false }),
  AuthProvider: ({ children }) => children,
}))

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockJobs = [
  { id: '1', title: 'Senior React Developer', department: 'Tech', hiringManager: 'Sam', positionType: 'Full-time', openings: 2, skills: ['React', 'TypeScript'], status: 'Open', candidateCount: 5, recruiterIds: [] },
  { id: '2', title: 'HR Manager',             department: 'HR',   hiringManager: 'Raj', positionType: 'Full-time', openings: 1, skills: ['HR'],               status: 'Closed', candidateCount: 0, recruiterIds: [] },
]
const mockUsers = [{ id: 'u1', name: 'Alice', role: 'recruiter' }]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockImplementation((url) => {
    if (url.includes('/users')) return Promise.resolve({ data: mockUsers })
    return Promise.resolve({ data: mockJobs })
  })
  api.post.mockResolvedValue({ data: {} })
  api.put.mockResolvedValue({ data: {} })
  api.delete.mockResolvedValue({ data: {} })
})

describe('Jobs page', () => {
  it('shows spinner while loading', () => {
    api.get.mockReturnValue(new Promise(() => {}))
    render(<Jobs />)
    expect(document.querySelector('.spinner')).toBeTruthy()
  })

  it('renders job cards after load', async () => {
    render(<Jobs />)
    await waitFor(() => expect(screen.getByText('Senior React Developer')).toBeInTheDocument())
    expect(screen.getByText('HR Manager')).toBeInTheDocument()
  })

  it('filters jobs by search text', async () => {
    render(<Jobs />)
    await waitFor(() => screen.getByText('Senior React Developer'))
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'React' } })
    expect(screen.getByText('Senior React Developer')).toBeInTheDocument()
    expect(screen.queryByText('HR Manager')).not.toBeInTheDocument()
  })

  it('filters jobs by status', async () => {
    render(<Jobs />)
    await waitFor(() => screen.getByText('Senior React Developer'))
    const statusSelect = screen.getAllByRole('combobox')[0]
    fireEvent.change(statusSelect, { target: { value: 'Closed' } })
    expect(screen.queryByText('Senior React Developer')).not.toBeInTheDocument()
    expect(screen.getByText('HR Manager')).toBeInTheDocument()
  })

  it('opens add job modal on button click', async () => {
    render(<Jobs />)
    await waitFor(() => screen.getByText('Senior React Developer'))
    fireEvent.click(screen.getByRole('button', { name: /new requisition/i }))
    expect(screen.getByText(/new job requisition/i)).toBeInTheDocument()
  })

  it('shows empty state when no jobs match filter', async () => {
    render(<Jobs />)
    await waitFor(() => screen.getByText('Senior React Developer'))
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'Quantum Engineer' } })
    expect(screen.getByText(/no job requisitions/i)).toBeInTheDocument()
  })
})

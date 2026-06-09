import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Candidates from '../pages/Candidates'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan', email: 'alice@test.com', role: 'Developer', department: 'Tech', experience: 4, ctcCurrent: 12, ctcExpected: 18, ctcUnit: 'LPA', noticePeriod: '30 days', status: 'Interview', score: 82, skills: ['React', 'Node.js'] },
  { id: 'c2', name: 'Bob Kumar',  email: 'bob@test.com',   role: 'Designer',  department: 'Tech', experience: 2, ctcCurrent: 8,  ctcExpected: 12, ctcUnit: 'LPA', noticePeriod: '60 days', status: 'New',       score: 65, skills: ['Figma'] },
]
const mockJobs = [
  { id: 'j1', title: 'Senior Developer' }
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockImplementation((url) => {
    if (url.includes('/jobs')) return Promise.resolve({ data: mockJobs })
    return Promise.resolve({ data: mockCandidates })
  })
})

describe('Candidates page', () => {
  it('renders candidate rows after load', async () => {
    render(<Candidates />)
    await waitFor(() => expect(screen.getByText('Alice Rajan')).toBeInTheDocument())
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })

  it('shows experience in years', async () => {
    render(<Candidates />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    expect(screen.getByText('4 yr')).toBeInTheDocument()
    expect(screen.getByText('2 yr')).toBeInTheDocument()
  })

  it('filters by search', async () => {
    render(<Candidates />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'Bob' } })
    expect(screen.queryByText('Alice Rajan')).not.toBeInTheDocument()
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })

  it('filters by status', async () => {
    render(<Candidates />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'Interview' } })
    expect(screen.getByText('Alice Rajan')).toBeInTheDocument()
    expect(screen.queryByText('Bob Kumar')).not.toBeInTheDocument()
  })

  it('opens add modal on button click', async () => {
    render(<Candidates />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.click(screen.getByRole('button', { name: /add candidate/i }))
    expect(screen.getByText('Add Candidate', { selector: '.modal-title' })).toBeInTheDocument()
  })

  it('opens detail view on row click', async () => {
    render(<Candidates />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    api.get.mockResolvedValueOnce({ data: [] })
    fireEvent.click(screen.getByText('Alice Rajan'))
    await waitFor(() => expect(screen.getAllByText('Alice Rajan').length).toBeGreaterThan(1))
  })
})

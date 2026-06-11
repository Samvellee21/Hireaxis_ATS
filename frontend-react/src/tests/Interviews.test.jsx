import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Interviews from '../pages/Interviews'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockInterviews = [
  { id: 'i1', candidateId: 'c1', jobId: 'j1', roundName: 'Technical 1', interviewer: 'Priya', date: '2024-12-10', status: 'Scheduled', notes: '' },
  { id: 'i2', candidateId: 'c2', jobId: 'j1', roundName: 'HR Screening', interviewer: 'Raj', date: '2024-12-11', status: 'Completed', rating: 4, feedback: 'Good communication' },
]
const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan' },
  { id: 'c2', name: 'Bob Kumar' },
]
const mockJobs = [{ id: 'j1', title: 'Senior Developer' }]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockImplementation((url) => {
    if (url.includes('/candidates')) return Promise.resolve({ data: mockCandidates })
    if (url.includes('/jobs'))       return Promise.resolve({ data: mockJobs })
    return Promise.resolve({ data: mockInterviews })
  })
  api.post.mockResolvedValue({ data: {} })
  api.patch.mockResolvedValue({ data: {} })
  api.delete.mockResolvedValue({ data: {} })
})

describe('Interviews page', () => {
  it('renders interview entries', async () => {
    render(<Interviews />)
    await waitFor(() => expect(screen.getByText('Alice Rajan')).toBeInTheDocument())
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })

  it('shows round names', async () => {
    render(<Interviews />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    expect(screen.getByText('Technical 1')).toBeInTheDocument()
    expect(screen.getByText('HR Screening')).toBeInTheDocument()
  })

  it('shows feedback for completed interviews', async () => {
    render(<Interviews />)
    await waitFor(() => screen.getByText('Good communication'))
  })

  it('opens schedule modal', async () => {
    render(<Interviews />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.click(screen.getByRole('button', { name: /schedule interview/i }))
    expect(screen.getAllByText(/schedule interview/i).length).toBeGreaterThan(1)
  })

  it('filters by search', async () => {
    render(<Interviews />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'Alice' } })
    expect(screen.getByText('Alice Rajan')).toBeInTheDocument()
    expect(screen.queryByText('Bob Kumar')).not.toBeInTheDocument()
  })
})

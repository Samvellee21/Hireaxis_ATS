import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Dashboard from '../pages/Dashboard'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockDashboard = {
  totalCandidates: 42,
  avgTimeToHire: 18,
  jobs: { open: 5, closed: 3 },
  funnel: { New: 10, Screening: 8, Interview: 6, Offer: 4, Hired: 3, Rejected: 11 },
  recentCandidates: [
    { id: '1', name: 'Alice Smith', email: 'alice@test.com', role: 'Developer', status: 'Interview', ctcCurrent: 12, ctcExpected: 18, score: 85 },
    { id: '2', name: 'Bob Jones',  email: 'bob@test.com',   role: 'Designer',   status: 'New',       score: 60 },
  ],
  activity: [],
}

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: mockDashboard })
})

describe('Dashboard', () => {
  it('shows loading spinner initially', () => {
    api.get.mockReturnValue(new Promise(() => {}))
    render(<Dashboard />)
    expect(document.querySelector('.spinner') || document.querySelector('[style*="spin"]')).toBeTruthy()
  })

  it('renders stat cards after load', async () => {
    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText('42')).toBeInTheDocument())
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('18d')).toBeInTheDocument()
  })

  it('renders recent candidates table', async () => {
    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText('Alice Smith')).toBeInTheDocument())
    expect(screen.getByText('Bob Jones')).toBeInTheDocument()
  })

  it('shows CTC range for candidates that have it', async () => {
    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText('12 LPA → 18 LPA')).toBeInTheDocument())
  })

  it('shows pipeline overview stages', async () => {
    render(<Dashboard />)
    await waitFor(() => expect(screen.getAllByText('Interview').length).toBeGreaterThan(0))
    expect(screen.getByText('Screening')).toBeInTheDocument()
    expect(screen.getByText('Hired')).toBeInTheDocument()
  })
})

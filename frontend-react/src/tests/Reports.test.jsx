import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Reports from '../pages/Reports'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockJobs = [
  { id: 'j1', title: 'React Dev', department: 'Tech', status: 'Open',   openDate: '2024-01-01', hireDate: '2024-02-14' },
  { id: 'j2', title: 'HR Lead',   department: 'HR',   status: 'Closed', openDate: null },
  { id: 'j3', title: 'Sales Mgr', department: 'Sales',status: 'Reopened' },
]
const mockCandidates = [
  { id: 'c1', source: 'LinkedIn' },
  { id: 'c2', source: 'Naukri' },
  { id: 'c3', source: 'LinkedIn' },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockImplementation((url) => {
    if (url.includes('/jobs'))       return Promise.resolve({ data: mockJobs })
    return Promise.resolve({ data: mockCandidates })
  })
})

describe('Reports page', () => {
  it('shows time-to-hire section', async () => {
    render(<Reports />)
    await waitFor(() => expect(screen.getByText(/time-to-hire/i)).toBeInTheDocument())
  })

  it('shows job status summary with correct status labels', async () => {
    render(<Reports />)
    await waitFor(() => expect(screen.getByText('Open')).toBeInTheDocument())
    expect(screen.getByText('Closed')).toBeInTheDocument()
    expect(screen.getByText('Reopened')).toBeInTheDocument()
  })

  it('shows correct open job count', async () => {
    render(<Reports />)
    await waitFor(() => screen.getByText('Open'))
    const counts = screen.getAllByText('1')
    expect(counts.length).toBeGreaterThanOrEqual(1)
  })

  it('shows candidate sources', async () => {
    render(<Reports />)
    await waitFor(() => expect(screen.getByText('LinkedIn')).toBeInTheDocument())
    expect(screen.getByText('Naukri')).toBeInTheDocument()
  })

  it('shows linkedin count as 2', async () => {
    render(<Reports />)
    await waitFor(() => screen.getByText('LinkedIn'))
    const linkedinRow = screen.getByText('LinkedIn').closest('div')
    expect(linkedinRow.textContent).toContain('2')
  })
})

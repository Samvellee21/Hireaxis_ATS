import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Pipeline from '../pages/Pipeline'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan', role: 'Developer', experience: 4, skills: ['React'], status: 'Interview', source: 'LinkedIn' },
  { id: 'c2', name: 'Bob Kumar',   role: 'Designer',  experience: 2, skills: ['Figma'], status: 'New',       source: 'Naukri' },
  { id: 'c3', name: 'Carol Singh', role: 'PM',        experience: 6, skills: [],        status: 'Offer',     source: 'Referral' },
  { id: 'c4', name: 'Dan Patel',   role: 'QA',        experience: 3, skills: ['Selenium'], status: 'Rejected', source: 'Manual' },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: mockCandidates })
})

describe('Pipeline page', () => {
  it('renders all stage columns', async () => {
    render(<Pipeline />)
    await waitFor(() => screen.getByText('New'))
    expect(screen.getByText('Screening')).toBeInTheDocument()
    expect(screen.getByText('Interview')).toBeInTheDocument()
    expect(screen.getByText('Offer')).toBeInTheDocument()
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })

  it('places candidates in correct columns', async () => {
    render(<Pipeline />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
    expect(screen.getByText('Carol Singh')).toBeInTheDocument()
    expect(screen.getByText('Dan Patel')).toBeInTheDocument()
  })

  it('shows experience in years on cards', async () => {
    render(<Pipeline />)
    await waitFor(() => screen.getByText('4yr'))
    expect(screen.getByText('2yr')).toBeInTheDocument()
  })

  it('shows total count in header', async () => {
    render(<Pipeline />)
    await waitFor(() => screen.getByText(/4 candidates/i))
  })
})

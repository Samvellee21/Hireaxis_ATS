import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import EmailHub from '../pages/EmailHub'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan', email: 'alice@test.com' },
  { id: 'c2', name: 'Bob Kumar',   email: 'bob@test.com' },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: mockCandidates })
  api.post.mockResolvedValue({ data: { message: 'Emails sent' } })
})

describe('EmailHub page', () => {
  it('renders candidates list', async () => {
    render(<EmailHub />)
    await waitFor(() => expect(screen.getByText('Alice Rajan')).toBeInTheDocument())
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })

  it('applies template on button click', async () => {
    render(<EmailHub />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.click(screen.getByText('Shortlist'))
    const matches = screen.getAllByDisplayValue(/You have been shortlisted/i)
    expect(matches.length).toBeGreaterThan(0)
  })

  it('send button disabled when no recipients selected', async () => {
    render(<EmailHub />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.click(screen.getByText('Offer'))
    const sendBtn = screen.getByRole('button', { name: /send to/i })
    expect(sendBtn).toBeDisabled()
  })

  it('selects candidate on checkbox click', async () => {
    render(<EmailHub />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    const checkboxes = screen.getAllByRole('checkbox')
    fireEvent.click(checkboxes[0])
    expect(screen.getAllByText(/1 recipient/i).length).toBeGreaterThan(0)
  })

  it('filters candidates by search', async () => {
    render(<EmailHub />)
    await waitFor(() => screen.getByText('Alice Rajan'))
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'Bob' } })
    expect(screen.queryByText('Alice Rajan')).not.toBeInTheDocument()
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })
})

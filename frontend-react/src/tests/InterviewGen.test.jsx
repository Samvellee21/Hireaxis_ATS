import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import InterviewGen from '../pages/InterviewGen'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan', role: 'React Developer', skills: ['React', 'TypeScript'] },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: mockCandidates })
})

describe('InterviewGen page', () => {
  it('renders setup form', async () => {
    render(<InterviewGen />)
    expect(screen.getByPlaceholderText(/senior react developer/i)).toBeInTheDocument()
  })

  it('generate button is disabled without role', async () => {
    render(<InterviewGen />)
    expect(screen.getByText(/generate questions/i)).toBeDisabled()
  })

  it('generates questions after filling role', async () => {
    render(<InterviewGen />)
    await act(async () => {})
    fireEvent.change(screen.getByPlaceholderText(/senior react developer/i), { target: { value: 'Frontend Dev' } })
    fireEvent.click(screen.getByText(/generate questions/i))
    await waitFor(() => expect(screen.getByText(/copy all questions/i)).toBeInTheDocument(), { timeout: 3000 })
    expect(screen.queryByText(/questions appear here/i)).not.toBeInTheDocument()
  })

  it('auto-fills role from candidate dropdown', async () => {
    render(<InterviewGen />)
    await waitFor(() => screen.getByText('Alice Rajan — React Developer'))
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'c1' } })
    expect(screen.getByDisplayValue('React Developer')).toBeInTheDocument()
  })

  it('shows copy button after generation', async () => {
    render(<InterviewGen />)
    await act(async () => {})
    fireEvent.change(screen.getByPlaceholderText(/senior react developer/i), { target: { value: 'Backend Dev' } })
    fireEvent.click(screen.getByText(/generate questions/i))
    await waitFor(() => expect(screen.getByText(/copy all questions/i)).toBeInTheDocument(), { timeout: 3000 })
  })
})

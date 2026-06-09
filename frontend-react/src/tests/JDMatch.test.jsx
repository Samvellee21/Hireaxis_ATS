import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import JDMatch from '../pages/JDMatch'
import api from '../lib/api'

vi.mock('../lib/api', () => ({
  default: {
    get: vi.fn(),
    interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
  },
}))

const mockCandidates = [
  { id: 'c1', name: 'Alice Rajan', role: 'Developer', experience: 5, skills: ['React', 'TypeScript', 'Node.js'], ctcExpected: 20, noticePeriod: '30' },
  { id: 'c2', name: 'Bob Kumar',   role: 'Designer',  experience: 2, skills: ['Figma'],                          ctcExpected: 12, noticePeriod: '60' },
]

beforeEach(() => {
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: mockCandidates })
})

describe('JDMatch page', () => {
  it('renders JD form fields', async () => {
    render(<JDMatch />)
    expect(screen.getByPlaceholderText(/senior react developer/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/react, typescript/i)).toBeInTheDocument()
  })

  it('does not allow matching without job title', async () => {
    render(<JDMatch />)
    const btn = screen.getByRole('button', { name: /match candidates/i })
    expect(btn).toBeDisabled()
  })

  it('shows ranked results after match', async () => {
    render(<JDMatch />)
    await act(async () => {})
    fireEvent.change(screen.getByPlaceholderText(/senior react developer/i), { target: { value: 'React Developer' } })
    fireEvent.change(screen.getByPlaceholderText(/react, typescript/i), { target: { value: 'React, TypeScript' } })
    fireEvent.click(screen.getByRole('button', { name: /match candidates/i }))
    await waitFor(() => expect(screen.getByText('Alice Rajan')).toBeInTheDocument(), { timeout: 2000 })
    expect(screen.getByText('Bob Kumar')).toBeInTheDocument()
  })

  it('shows matched skills in results', async () => {
    render(<JDMatch />)
    await act(async () => {})
    fireEvent.change(screen.getByPlaceholderText(/senior react developer/i), { target: { value: 'React Dev' } })
    fireEvent.change(screen.getByPlaceholderText(/react, typescript/i), { target: { value: 'React' } })
    fireEvent.click(screen.getByRole('button', { name: /match candidates/i }))
    await waitFor(() => screen.getByText('Alice Rajan'), { timeout: 2000 })
    expect(screen.getByText('react')).toBeInTheDocument()
  })

  it('sorts highest score first', async () => {
    render(<JDMatch />)
    await act(async () => {})
    fireEvent.change(screen.getByPlaceholderText(/senior react developer/i), { target: { value: 'React Dev' } })
    fireEvent.change(screen.getByPlaceholderText(/react, typescript/i), { target: { value: 'React, TypeScript, Node.js' } })
    fireEvent.click(screen.getByRole('button', { name: /match candidates/i }))
    await waitFor(() => screen.getByText('Alice Rajan'), { timeout: 2000 })
    const names = screen.getAllByText(/Alice Rajan|Bob Kumar/)
    expect(names[0].textContent).toContain('Alice Rajan')
  })
})

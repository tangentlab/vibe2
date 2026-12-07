import { render, screen } from '@testing-library/react'
import Link from 'next/link'

// Simple BackButton component test
const BackButton = () => (
  <Link href="/" className="inline-block mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
    ← Back to Home
  </Link>
)

describe('BackButton', () => {
  it('renders with correct text', () => {
    render(<BackButton />)
    
    const button = screen.getByText(/back to home/i)
    expect(button).toBeInTheDocument()
  })

  it('links to home page', () => {
    render(<BackButton />)
    
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/')
  })

  it('has proper styling classes', () => {
    render(<BackButton />)
    
    const link = screen.getByRole('link')
    expect(link).toHaveClass('bg-blue-500', 'text-white', 'rounded')
  })
})


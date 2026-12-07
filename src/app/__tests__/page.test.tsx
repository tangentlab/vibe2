import { render, screen } from '@testing-library/react'
import HomePage from '../page'

describe('HomePage', () => {
  it('renders the main heading', () => {
    render(<HomePage />)
    
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeInTheDocument()
  })

  it('renders navigation links to all demos', () => {
    render(<HomePage />)
    
    // Check for demo links
    expect(screen.getByText(/rotating.*cube/i)).toBeInTheDocument()
    expect(screen.getByText(/particle.*mouse/i)).toBeInTheDocument()
    expect(screen.getByText(/landscape.*trees/i)).toBeInTheDocument()
    expect(screen.getByText(/audio.*analyzer/i)).toBeInTheDocument()
    expect(screen.getByText(/3d.*model.*hotspots/i)).toBeInTheDocument()
  })

  it('has proper navigation structure', () => {
    render(<HomePage />)
    
    // Should have a main content area
    const main = screen.getByRole('main')
    expect(main).toBeInTheDocument()
  })
})


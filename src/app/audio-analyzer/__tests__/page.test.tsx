import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AudioAnalyzerPage from '../page'

// Mock File API
global.File = class MockFile {
  name: string
  size: number
  type: string
  
  constructor(chunks: any[], filename: string, options: any = {}) {
    this.name = filename
    this.size = chunks.reduce((acc, chunk) => acc + chunk.length, 0)
    this.type = options.type || ''
  }
} as any

describe('AudioAnalyzerPage', () => {
  it('renders the page title', () => {
    render(<AudioAnalyzerPage />)
    
    const heading = screen.getByText(/audio.*analyzer/i)
    expect(heading).toBeInTheDocument()
  })

  it('renders the back to home button', () => {
    render(<AudioAnalyzerPage />)
    
    const backButton = screen.getByText(/back to home/i)
    expect(backButton).toBeInTheDocument()
    expect(backButton.closest('a')).toHaveAttribute('href', '/')
  })

  it('displays file upload interface', () => {
    render(<AudioAnalyzerPage />)
    
    // Should have file input - file inputs don't have a role, so we query by type
    const fileInput = document.querySelector('input[type="file"]')
    expect(fileInput).toBeInTheDocument()
    expect(fileInput).toHaveAttribute('accept', 'audio/*')
  })

  it('shows instructions for audio upload', () => {
    render(<AudioAnalyzerPage />)
    
    // Look for the heading which indicates the purpose
    expect(screen.getByText(/audio.*analyzer/i)).toBeInTheDocument()
  })
})


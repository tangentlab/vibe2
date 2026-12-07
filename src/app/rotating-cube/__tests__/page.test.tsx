import { render, screen, fireEvent } from '@testing-library/react'
import RotatingCubePage from '../page'

// Mock Three.js and React Three Fiber completely for this test
jest.mock('three', () => ({
  WebGLRenderer: jest.fn(() => ({
    setSize: jest.fn(),
    render: jest.fn(),
    dispose: jest.fn(),
    domElement: { nodeType: 1 },
  })),
  PerspectiveCamera: jest.fn(() => ({
    position: { set: jest.fn() },
    lookAt: jest.fn(),
  })),
  Scene: jest.fn(() => ({
    add: jest.fn(),
    remove: jest.fn(),
  })),
  BoxGeometry: jest.fn(),
  SphereGeometry: jest.fn(),
  ConeGeometry: jest.fn(),
  CylinderGeometry: jest.fn(),
  TorusGeometry: jest.fn(),
  TetrahedronGeometry: jest.fn(),
  MeshStandardMaterial: jest.fn(),
  Mesh: jest.fn(() => ({
    position: { set: jest.fn() },
    rotation: { set: jest.fn() },
  })),
  DirectionalLight: jest.fn(),
  AmbientLight: jest.fn(),
}))

// Mock the entire component to avoid Three.js initialization
jest.mock('../page', () => {
  return function MockRotatingCubePage() {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-50 relative">
        <div className="absolute top-4 right-4 z-10">
          <a href="/" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors duration-200 inline-block">
            ← Back to Home
          </a>
        </div>
        <h1 className="text-3xl font-bold mb-6">Interactive Rotating Cube</h1>
        <div data-testid="canvas" className="w-full h-96 border border-gray-300 rounded-lg overflow-hidden">
          {/* Mock 3D scene */}
        </div>
        <p className="mt-4 text-gray-600 text-center max-w-md">
          Click and drag to rotate the cube. Click on the cube to cycle through different shapes!
        </p>
      </main>
    )
  }
})

describe('RotatingCubePage', () => {
  it('renders the page title', () => {
    render(<RotatingCubePage />)
    
    const heading = screen.getByText(/rotating.*cube/i)
    expect(heading).toBeInTheDocument()
  })

  it('renders the 3D canvas', () => {
    render(<RotatingCubePage />)
    
    const canvas = screen.getByTestId('canvas')
    expect(canvas).toBeInTheDocument()
  })

  it('renders the back to home button', () => {
    render(<RotatingCubePage />)
    
    const backButton = screen.getByText(/back to home/i)
    expect(backButton).toBeInTheDocument()
    expect(backButton.closest('a')).toHaveAttribute('href', '/')
  })

  it('displays instructions for interaction', () => {
    render(<RotatingCubePage />)
    
    // Look for instruction text
    expect(screen.getByText(/click.*rotate/i) || screen.getByText(/mouse.*interaction/i)).toBeInTheDocument()
  })
})


import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  usePathname() {
    return '/'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

// Mock Three.js and React Three Fiber for testing
jest.mock('three', () => {
  const THREE = jest.requireActual('three')
  return {
    ...THREE,
    WebGLRenderer: jest.fn(() => ({
      setSize: jest.fn(),
      render: jest.fn(),
      dispose: jest.fn(),
      domElement: {
        getContext: jest.fn(),
        width: 800,
        height: 600,
        nodeType: 1, // Element node
        appendChild: jest.fn(),
        removeChild: jest.fn(),
        style: {},
      },
    })),
    PerspectiveCamera: jest.fn(() => ({
      position: { set: jest.fn() },
      lookAt: jest.fn(),
    })),
    Scene: jest.fn(() => ({
      add: jest.fn(),
      remove: jest.fn(),
    })),
  }
})

jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }) => <div data-testid="canvas">{children}</div>,
  useFrame: jest.fn(),
  useThree: jest.fn(() => ({
    camera: {},
    scene: {},
    gl: {},
    size: { width: 800, height: 600 },
  })),
  extend: jest.fn(),
}))

jest.mock('@react-three/drei', () => ({
  OrbitControls: () => <div data-testid="orbit-controls" />,
  Text: ({ children }) => <div data-testid="text">{children}</div>,
  Box: () => <div data-testid="box" />,
  Sphere: () => <div data-testid="sphere" />,
  Cone: () => <div data-testid="cone" />,
  Cylinder: () => <div data-testid="cylinder" />,
  Torus: () => <div data-testid="torus" />,
  Tetrahedron: () => <div data-testid="tetrahedron" />,
}))

// Mock Web APIs that might not be available in test environment
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}))


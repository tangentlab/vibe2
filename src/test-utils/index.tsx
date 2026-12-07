import React, { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'

// Custom render function that includes common providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>
}

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }

// Helper function for testing Three.js components
export const renderThreeComponent = (component: ReactElement) => {
  return customRender(component)
}

// Mock functions for common Three.js interactions
export const mockThreeJSMethods = {
  mockUseFrame: jest.fn(),
  mockUseThree: jest.fn(() => ({
    camera: {
      position: { set: jest.fn() },
      lookAt: jest.fn(),
    },
    scene: {
      add: jest.fn(),
      remove: jest.fn(),
    },
    gl: {
      setSize: jest.fn(),
      render: jest.fn(),
    },
    size: { width: 800, height: 600 },
  })),
}

// Helper to create mock refs for Three.js objects
export const createMockRef = <T = any>(initialValue: T | null = null) => ({
  current: initialValue,
})

// Common test data
export const mockMouseEvent = {
  clientX: 100,
  clientY: 100,
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
}

export const mockTouchEvent = {
  touches: [{ clientX: 100, clientY: 100 }],
  preventDefault: jest.fn(),
  stopPropagation: jest.fn(),
}



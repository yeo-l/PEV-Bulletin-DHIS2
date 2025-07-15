/**
 * Configuration Jest pour les tests du module Bulletin PEV
 */

import '@testing-library/jest-dom'
import 'jest-canvas-mock'

// Mock global fetch
global.fetch = jest.fn()

// Mock window.matchMedia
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

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
global.localStorage = localStorageMock

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
global.sessionStorage = sessionStorageMock

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mocked-url')
global.URL.revokeObjectURL = jest.fn()

// Mock console pour réduire le bruit durant les tests
const originalConsole = global.console
global.console = {
  ...originalConsole,
  warn: jest.fn(),
  error: jest.fn(),
  log: process.env.NODE_ENV === 'test' ? jest.fn() : originalConsole.log,
}

// Mock de l'API File pour les tests d'upload
global.File = class MockFile {
  constructor(parts, filename, properties) {
    this.parts = parts
    this.name = filename
    this.size = parts.reduce((acc, part) => acc + part.length, 0)
    this.type = properties?.type || ''
    this.lastModified = Date.now()
  }
}

// Mock de Blob pour les exports
global.Blob = class MockBlob {
  constructor(parts, options) {
    this.parts = parts
    this.size = parts.reduce((acc, part) => acc + part.length, 0)
    this.type = options?.type || ''
  }
}

// Mock des APIs de géolocalisation
global.navigator.geolocation = {
  getCurrentPosition: jest.fn(),
  watchPosition: jest.fn(),
  clearWatch: jest.fn(),
}

// Mock de l'API Clipboard
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: jest.fn().mockResolvedValue(undefined),
    readText: jest.fn().mockResolvedValue(''),
  },
})

// Mock de performance.now() pour les tests de performance
const mockPerformance = {
  now: jest.fn(() => Date.now()),
  mark: jest.fn(),
  measure: jest.fn(),
  getEntriesByName: jest.fn(() => []),
  getEntriesByType: jest.fn(() => []),
}
global.performance = mockPerformance

// Mock de Canvas pour les graphiques
HTMLCanvasElement.prototype.getContext = jest.fn(() => ({
  fillRect: jest.fn(),
  clearRect: jest.fn(),
  getImageData: jest.fn(() => ({ data: new Array(4) })),
  putImageData: jest.fn(),
  createImageData: jest.fn(() => ({ data: new Array(4) })),
  setTransform: jest.fn(),
  drawImage: jest.fn(),
  save: jest.fn(),
  fillText: jest.fn(),
  restore: jest.fn(),
  beginPath: jest.fn(),
  moveTo: jest.fn(),
  lineTo: jest.fn(),
  closePath: jest.fn(),
  stroke: jest.fn(),
  translate: jest.fn(),
  scale: jest.fn(),
  rotate: jest.fn(),
  arc: jest.fn(),
  fill: jest.fn(),
  measureText: jest.fn(() => ({ width: 0 })),
  transform: jest.fn(),
  rect: jest.fn(),
  clip: jest.fn(),
}))

// Mock pour les Web Workers (si utilisés)
global.Worker = class Worker {
  constructor(url) {
    this.url = url
    this.onmessage = null
  }
  
  postMessage(message) {
    // Simuler une réponse asynchrone
    setTimeout(() => {
      if (this.onmessage) {
        this.onmessage({ data: 'mocked response' })
      }
    }, 0)
  }
  
  terminate() {}
}

// Mock des APIs de notification
global.Notification = class Notification {
  constructor(title, options) {
    this.title = title
    this.options = options
  }
  
  static requestPermission() {
    return Promise.resolve('granted')
  }
  
  close() {}
}

// Mock de l'API Page Visibility
Object.defineProperty(document, 'hidden', {
  value: false,
  writable: true,
})

Object.defineProperty(document, 'visibilityState', {
  value: 'visible',
  writable: true,
})

// Mock de l'API Network Information
Object.defineProperty(navigator, 'connection', {
  value: {
    effectiveType: '4g',
    downlink: 10,
    saveData: false,
  },
  writable: true,
})

// Mock des APIs de crypto pour les UUIDs
global.crypto = {
  getRandomValues: jest.fn((arr) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256)
    }
    return arr
  }),
  randomUUID: jest.fn(() => '12345678-1234-4123-8123-123456789012'),
}

// Helper pour simuler les retards réseau
export const simulateNetworkDelay = (ms = 100) => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Helper pour créer des données de test
export const createMockBulletinData = (overrides = {}) => ({
  id: 'test-bulletin-1',
  period: '2024W29',
  generatedAt: new Date('2024-07-15'),
  diseases: [
    {
      disease: 'polio',
      newCases: 5,
      totalCases: 50,
      confirmedCases: 3,
      suspectedCases: 2,
      regions: [
        { name: 'Nord', cases: 2, incidence: '1.2' },
        { name: 'Sud', cases: 3, incidence: '0.8' }
      ]
    }
  ],
  summary: {
    totalNewCases: 5,
    alertDiseases: [],
    keyFindings: ['Situation stable cette semaine']
  },
  ...overrides
})

// Helper pour créer une configuration de test
export const createMockConfig = (overrides = {}) => ({
  name: 'Bulletin Test',
  diseases: ['polio', 'measles'],
  period: 'weekly',
  template: 'standard',
  orgUnits: ['ou1', 'ou2'],
  indicators: ['ind1', 'ind2'],
  favorites: ['fav1'],
  autoGenerate: false,
  ...overrides
})

// Helper pour créer des données utilisateur de test
export const createMockUser = (overrides = {}) => ({
  id: 'user123',
  username: 'testuser',
  name: 'Test User',
  authorities: [
    'M_dhis-web-bulletin-pev',
    'F_BULLETIN_VIEW',
    'F_BULLETIN_GENERATE'
  ],
  organisationUnits: [
    { id: 'ou1', name: 'Test Org Unit' }
  ],
  ...overrides
})

// Mock des données DHIS2
export const mockDHIS2Data = {
  indicators: {
    indicators: [
      { id: 'ind1', displayName: 'Couverture Polio', description: 'Test indicator' },
      { id: 'ind2', displayName: 'Incidence Rougeole', description: 'Test indicator 2' }
    ]
  },
  visualizations: {
    visualizations: [
      { id: 'viz1', displayName: 'Graphique Polio', type: 'LINE' },
      { id: 'viz2', displayName: 'Carte Rougeole', type: 'MAP' }
    ]
  },
  organisationUnits: {
    organisationUnits: [
      { id: 'ou1', displayName: 'Région Nord', level: 2 },
      { id: 'ou2', displayName: 'Région Sud', level: 2 }
    ]
  }
}

// Cleanup après chaque test
afterEach(() => {
  // Reset des mocks
  jest.clearAllMocks()
  
  // Reset localStorage
  localStorageMock.clear()
  sessionStorageMock.clear()
  
  // Reset fetch mock
  if (global.fetch.mockClear) {
    global.fetch.mockClear()
  }
  
  // Reset console mocks
  console.warn.mockClear?.()
  console.error.mockClear?.()
  console.log.mockClear?.()
})

// Setup global avant tous les tests
beforeAll(() => {
  // Configuration des timers si nécessaire
  jest.useFakeTimers()
})

// Cleanup global après tous les tests
afterAll(() => {
  // Restaurer les timers
  jest.useRealTimers()
  
  // Restaurer console
  global.console = originalConsole
})
/**
 * Tests unitaires pour les fonctions utilitaires
 * Module Bulletin PEV - DHIS2
 */

import {
  getWeekNumber,
  formatPeriod,
  parsePeriod,
  getPeriodDates,
  formatPeriodDisplay,
  getAlertLevel,
  calculateTrend,
  aggregateByRegion,
  calculateStats,
  validateBulletinConfig,
  validatePeriod,
  formatNumber,
  formatPercentage,
  formatDate,
  getDiseaseLabel,
  generateFilename,
  formatAIQuery,
  categorizeAIQuery
} from '../../utils/helpers'

import { DISEASES, ALERT_LEVELS } from '../../utils/constants'

// ===== TESTS GESTION DES DATES =====

describe('Gestion des dates et périodes', () => {
  test('getWeekNumber calcule correctement le numéro de semaine', () => {
    const date = new Date('2024-01-15') // Milieu janvier 2024
    const weekNumber = getWeekNumber(date)
    expect(weekNumber).toBeGreaterThan(0)
    expect(weekNumber).toBeLessThanOrEqual(53)
  })

  test('formatPeriod formate correctement une période hebdomadaire', () => {
    const date = new Date('2024-07-15')
    const period = formatPeriod(date, 'weekly')
    expect(period).toMatch(/^\d{4}W\d{1,2}$/)
    expect(period).toContain('2024W')
  })

  test('formatPeriod formate correctement une période mensuelle', () => {
    const date = new Date('2024-07-15')
    const period = formatPeriod(date, 'monthly')
    expect(period).toBe('202407')
  })

  test('formatPeriod formate correctement une période trimestrielle', () => {
    const date = new Date('2024-07-15')
    const period = formatPeriod(date, 'quarterly')
    expect(period).toBe('2024Q3')
  })

  test('parsePeriod parse correctement une période hebdomadaire', () => {
    const period = '2024W29'
    const date = parsePeriod(period)
    expect(date).toBeInstanceOf(Date)
    expect(date.getFullYear()).toBe(2024)
  })

  test('getPeriodDates retourne les bonnes dates pour une semaine', () => {
    const period = '2024W29'
    const { startDate, endDate } = getPeriodDates(period)
    
    expect(startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffDays = (end - start) / (1000 * 60 * 60 * 24)
    expect(diffDays).toBe(6) // 7 jours - 1
  })

  test('formatPeriodDisplay formate correctement pour l\'affichage', () => {
    expect(formatPeriodDisplay('2024W29')).toBe('Semaine 29, 2024')
    expect(formatPeriodDisplay('2024Q3')).toBe('T3 2024')
    expect(formatPeriodDisplay('202407')).toBe('Juillet 2024')
  })
})

// ===== TESTS GESTION DES DONNÉES =====

describe('Gestion des données', () => {
  test('getAlertLevel retourne le bon niveau pour polio', () => {
    const lowLevel = getAlertLevel(5, 'polio')
    const mediumLevel = getAlertLevel(15, 'polio')
    const highLevel = getAlertLevel(25, 'polio')
    
    expect(lowLevel.value).toBe('low')
    expect(mediumLevel.value).toBe('medium')
    expect(highLevel.value).toBe('high')
  })

  test('calculateTrend calcule correctement les tendances', () => {
    const trendUp = calculateTrend(20, 15)
    expect(trendUp.direction).toBe('up')
    expect(trendUp.percentage).toBe(33.3)
    expect(trendUp.change).toBe(5)

    const trendDown = calculateTrend(10, 15)
    expect(trendDown.direction).toBe('down')
    expect(trendDown.percentage).toBe(33.3)
    expect(trendDown.change).toBe(5)

    const trendStable = calculateTrend(15, 15)
    expect(trendStable.direction).toBe('stable')
    expect(trendStable.percentage).toBe(0)
    expect(trendStable.change).toBe(0)

    const trendFromZero = calculateTrend(10, 0)
    expect(trendFromZero.direction).toBe('stable')
    expect(trendFromZero.change).toBe(10)
  })

  test('aggregateByRegion agrège correctement les données', () => {
    const data = [
      { orgUnit: 'Region1', cases: 5 },
      { orgUnit: 'Region1', cases: 3 },
      { orgUnit: 'Region2', cases: 7 },
      { orgUnit: 'Region2', cases: 2 }
    ]

    const aggregated = aggregateByRegion(data, 'orgUnit')
    
    expect(aggregated).toHaveLength(2)
    expect(aggregated[0].region).toBe('Region1')
    expect(aggregated[0].count).toBe(2)
    expect(aggregated[1].region).toBe('Region2')
    expect(aggregated[1].count).toBe(2)
  })

  test('calculateStats calcule correctement les statistiques', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const stats = calculateStats(values)
    
    expect(stats.min).toBe(1)
    expect(stats.max).toBe(10)
    expect(stats.mean).toBe(5.5)
    expect(stats.median).toBe(5.5)
    expect(stats.sum).toBe(55)
  })

  test('calculateStats gère les tableaux vides', () => {
    const stats = calculateStats([])
    
    expect(stats.min).toBe(0)
    expect(stats.max).toBe(0)
    expect(stats.mean).toBe(0)
    expect(stats.median).toBe(0)
    expect(stats.sum).toBe(0)
  })
})

// ===== TESTS VALIDATION =====

describe('Validation des données', () => {
  test('validateBulletinConfig valide une configuration correcte', () => {
    const validConfig = {
      name: 'Bulletin Test',
      diseases: ['polio', 'measles'],
      period: 'weekly',
      orgUnits: ['ou1', 'ou2']
    }

    const result = validateBulletinConfig(validConfig)
    expect(result.isValid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  test('validateBulletinConfig détecte les erreurs', () => {
    const invalidConfig = {
      name: 'AB', // Trop court
      diseases: [], // Vide
      period: 'invalid', // Invalide
      orgUnits: [] // Vide
    }

    const result = validateBulletinConfig(invalidConfig)
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  test('validatePeriod valide les formats de période', () => {
    expect(validatePeriod('2024W29')).toBe(true)
    expect(validatePeriod('202407')).toBe(true)
    expect(validatePeriod('2024Q3')).toBe(true)
    expect(validatePeriod('invalid')).toBe(false)
    expect(validatePeriod('2024W99')).toBe(true) // Syntaxe valide même si semaine n'existe pas
  })
})

// ===== TESTS FORMATAGE =====

describe('Formatage des données', () => {
  test('formatNumber formate correctement les nombres', () => {
    expect(formatNumber(1234)).toBe('1 234')
    expect(formatNumber(1234567)).toBe('1 234 567')
    expect(formatNumber(0)).toBe('0')
  })

  test('formatPercentage calcule et formate les pourcentages', () => {
    expect(formatPercentage(25, 100)).toBe('25.0%')
    expect(formatPercentage(33, 100, 2)).toBe('33.00%')
    expect(formatPercentage(10, 0)).toBe('0%') // Division par zéro
  })

  test('formatDate formate les dates en français', () => {
    const date = new Date('2024-07-15')
    const formatted = formatDate(date)
    expect(formatted).toContain('juillet')
    expect(formatted).toContain('2024')
  })

  test('getDiseaseLabel retourne les bons labels', () => {
    expect(getDiseaseLabel('polio')).toBe('Poliomyélite')
    expect(getDiseaseLabel('measles')).toBe('Rougeole')
    expect(getDiseaseLabel('yellowFever')).toBe('Fièvre Jaune')
    expect(getDiseaseLabel('nnt')).toBe('Tétanos Néonatal')
    expect(getDiseaseLabel('unknown')).toBe('unknown')
  })

  test('generateFilename génère des noms de fichiers valides', () => {
    const bulletin = {
      period: '2024W29'
    }
    
    const filename = generateFilename(bulletin, 'pdf', '.pdf')
    expect(filename).toMatch(/^bulletin-pev-2024-29-\d{4}-\d{2}-\d{2}\.pdf$/)
  })
})

// ===== TESTS ASSISTANT IA =====

describe('Assistant IA', () => {
  test('formatAIQuery nettoie les requêtes', () => {
    const query = '  Analysér les données de POLIO  '
    const cleaned = formatAIQuery(query)
    expect(cleaned).toBe('analyser les donnees de polio')
  })

  test('categorizeAIQuery catégorise correctement', () => {
    expect(categorizeAIQuery('données polio')).toBe('polio')
    expect(categorizeAIQuery('rougeole tendances')).toBe('measles')
    expect(categorizeAIQuery('fièvre jaune alerte')).toBe('yellowFever')
    expect(categorizeAIQuery('tétanos néonatal')).toBe('tetanus')
    expect(categorizeAIQuery('exporter bulletin')).toBe('export')
    expect(categorizeAIQuery('nouvelle épidémie')).toBe('alerts')
    expect(categorizeAIQuery('question générale')).toBe('general')
  })
})

// ===== TESTS D'INTÉGRATION =====

describe('Tests d\'intégration', () => {
  test('Workflow complet : formatage période -> validation -> affichage', () => {
    const date = new Date('2024-07-15')
    const period = formatPeriod(date, 'weekly')
    const isValid = validatePeriod(period)
    const display = formatPeriodDisplay(period)
    
    expect(isValid).toBe(true)
    expect(display).toContain('Semaine')
    expect(display).toContain('2024')
  })

  test('Workflow bulletin : configuration -> validation -> génération nom', () => {
    const config = {
      name: 'Bulletin Hebdomadaire PEV',
      diseases: ['polio', 'measles'],
      period: 'weekly',
      orgUnits: ['region1']
    }
    
    const validation = validateBulletinConfig(config)
    expect(validation.isValid).toBe(true)
    
    const bulletin = {
      period: '2024W29',
      config
    }
    
    const filename = generateFilename(bulletin, 'pdf', '.pdf')
    expect(filename).toMatch(/bulletin-pev/)
  })
})

// ===== TESTS DE PERFORMANCE =====

describe('Tests de performance', () => {
  test('calculateStats performe bien avec de gros datasets', () => {
    const largeDataset = Array.from({ length: 10000 }, (_, i) => i)
    
    const start = performance.now()
    const stats = calculateStats(largeDataset)
    const end = performance.now()
    
    expect(end - start).toBeLessThan(100) // Moins de 100ms
    expect(stats.sum).toBe(49995000) // Somme de 0 à 9999
  })

  test('aggregateByRegion performe bien avec beaucoup de régions', () => {
    const data = Array.from({ length: 1000 }, (_, i) => ({
      orgUnit: `Region${i % 10}`,
      cases: Math.floor(Math.random() * 100)
    }))
    
    const start = performance.now()
    const aggregated = aggregateByRegion(data, 'orgUnit')
    const end = performance.now()
    
    expect(end - start).toBeLessThan(50) // Moins de 50ms
    expect(aggregated).toHaveLength(10) // 10 régions distinctes
  })
})

// ===== TESTS EDGE CASES =====

describe('Cas limites', () => {
  test('Gestion des valeurs nulles et undefined', () => {
    expect(formatNumber(null)).toBe('0')
    expect(formatNumber(undefined)).toBe('0')
    expect(formatPercentage(null, 100)).toBe('0%')
    expect(calculateStats(null)).toEqual({
      min: 0, max: 0, mean: 0, median: 0, sum: 0
    })
  })

  test('Gestion des dates invalides', () => {
    const invalidDate = new Date('invalid')
    expect(() => getWeekNumber(invalidDate)).not.toThrow()
    expect(() => formatDate(invalidDate)).not.toThrow()
  })

  test('Gestion des périodes malformées', () => {
    expect(validatePeriod('')).toBe(false)
    expect(validatePeriod(null)).toBe(false)
    expect(validatePeriod(undefined)).toBe(false)
    expect(validatePeriod('abc')).toBe(false)
  })

  test('Gestion des configurations partielles', () => {
    const partialConfig = {
      name: 'Test'
      // Autres champs manquants
    }
    
    const result = validateBulletinConfig(partialConfig)
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })
})

// ===== SETUP ET TEARDOWN =====

beforeEach(() => {
  // Reset des mocks si nécessaire
  jest.clearAllMocks()
})

afterEach(() => {
  // Nettoyage après chaque test
})

beforeAll(() => {
  // Configuration globale des tests
})

afterAll(() => {
  // Nettoyage final
})
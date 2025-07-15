import { DISEASES, PERIOD_TYPES, ALERT_LEVELS, CHART_COLORS } from './constants'

/**
 * Utilitaires pour le module Bulletin PEV
 */

// ===== GESTION DES DATES ET PÉRIODES =====

/**
 * Obtient le numéro de semaine ISO
 */
export const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
}

/**
 * Formate une période au format DHIS2
 */
export const formatPeriod = (date, periodType = 'weekly') => {
  const d = new Date(date)
  
  switch (periodType) {
    case 'weekly':
      const year = d.getFullYear()
      const week = getWeekNumber(d)
      return `${year}W${week.toString().padStart(2, '0')}`
    
    case 'monthly':
      return `${d.getFullYear()}${(d.getMonth() + 1).toString().padStart(2, '0')}`
    
    case 'quarterly':
      const quarter = Math.floor(d.getMonth() / 3) + 1
      return `${d.getFullYear()}Q${quarter}`
    
    default:
      return d.toISOString().split('T')[0]
  }
}

/**
 * Parse une période DHIS2 vers un objet Date
 */
export const parsePeriod = (period) => {
  if (period.includes('W')) {
    // Format: 2024W15
    const [year, week] = period.split('W').map(Number)
    const firstDayOfYear = new Date(year, 0, 1)
    const daysToAdd = (week - 1) * 7
    return new Date(firstDayOfYear.getTime() + daysToAdd * 24 * 60 * 60 * 1000)
  }
  
  if (period.includes('Q')) {
    // Format: 2024Q1
    const [year, quarter] = period.split('Q').map(Number)
    return new Date(year, (quarter - 1) * 3, 1)
  }
  
  if (period.length === 6) {
    // Format: 202401 (monthly)
    const year = parseInt(period.substring(0, 4))
    const month = parseInt(period.substring(4, 6)) - 1
    return new Date(year, month, 1)
  }
  
  return new Date(period)
}

/**
 * Obtient les dates de début et fin d'une période
 */
export const getPeriodDates = (period) => {
  const startDate = parsePeriod(period)
  let endDate = new Date(startDate)
  
  if (period.includes('W')) {
    endDate.setDate(endDate.getDate() + 6)
  } else if (period.includes('Q')) {
    endDate.setMonth(endDate.getMonth() + 3)
    endDate.setDate(endDate.getDate() - 1)
  } else if (period.length === 6) {
    endDate.setMonth(endDate.getMonth() + 1)
    endDate.setDate(endDate.getDate() - 1)
  }
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  }
}

/**
 * Formate une période pour l'affichage
 */
export const formatPeriodDisplay = (period) => {
  if (period.includes('W')) {
    const [year, week] = period.split('W')
    return `Semaine ${parseInt(week)}, ${year}`
  }
  
  if (period.includes('Q')) {
    const [year, quarter] = period.split('Q')
    return `T${quarter} ${year}`
  }
  
  if (period.length === 6) {
    const year = period.substring(0, 4)
    const month = parseInt(period.substring(4, 6))
    const monthNames = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ]
    return `${monthNames[month - 1]} ${year}`
  }
  
  return period
}

// ===== GESTION DES DONNÉES =====

/**
 * Calcule le niveau d'alerte basé sur le nombre de cas
 */
export const getAlertLevel = (cases, disease) => {
  const diseaseConfig = DISEASES[disease.toUpperCase()]
  if (!diseaseConfig) return ALERT_LEVELS.LOW
  
  if (cases >= diseaseConfig.seuils?.alerte_haute || cases >= 20) {
    return ALERT_LEVELS.HIGH
  }
  
  if (cases >= diseaseConfig.seuils?.alerte_moyenne || cases >= 10) {
    return ALERT_LEVELS.MEDIUM
  }
  
  return ALERT_LEVELS.LOW
}

/**
 * Obtient la couleur d'un niveau d'alerte
 */
export const getAlertColor = (level) => {
  switch (level.value || level) {
    case 'high':
      return 'text-red-600 bg-red-50 border-red-200'
    case 'medium':
      return 'text-orange-600 bg-orange-50 border-orange-200'
    default:
      return 'text-green-600 bg-green-50 border-green-200'
  }
}

/**
 * Calcule les tendances entre deux périodes
 */
export const calculateTrend = (current, previous) => {
  if (!previous || previous === 0) {
    return { direction: 'stable', percentage: 0, change: current }
  }
  
  const change = current - previous
  const percentage = Math.abs((change / previous) * 100)
  
  return {
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
    percentage: Math.round(percentage * 10) / 10,
    change: Math.abs(change)
  }
}

/**
 * Agrège les données par région
 */
export const aggregateByRegion = (data, regionField = 'orgUnit') => {
  const regionMap = new Map()
  
  data.forEach(item => {
    const region = item[regionField]
    if (!regionMap.has(region)) {
      regionMap.set(region, { region, count: 0, items: [] })
    }
    
    const existing = regionMap.get(region)
    existing.count += 1
    existing.items.push(item)
  })
  
  return Array.from(regionMap.values())
}

/**
 * Calcule les statistiques de base
 */
export const calculateStats = (values) => {
  if (!values || values.length === 0) {
    return { min: 0, max: 0, mean: 0, median: 0, sum: 0 }
  }
  
  const sorted = [...values].sort((a, b) => a - b)
  const sum = values.reduce((acc, val) => acc + val, 0)
  const mean = sum / values.length
  
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: Math.round(mean * 100) / 100,
    median: sorted.length % 2 === 0 
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)],
    sum
  }
}

// ===== VALIDATION DES DONNÉES =====

/**
 * Valide une configuration de bulletin
 */
export const validateBulletinConfig = (config) => {
  const errors = []
  
  if (!config.name || config.name.trim().length < 3) {
    errors.push('Le nom du bulletin doit contenir au moins 3 caractères')
  }
  
  if (!config.diseases || config.diseases.length === 0) {
    errors.push('Au moins une maladie doit être sélectionnée')
  }
  
  if (!config.period || !PERIOD_TYPES[config.period.toUpperCase()]) {
    errors.push('Type de période invalide')
  }
  
  if (config.orgUnits && config.orgUnits.length === 0) {
    errors.push('Au moins une unité organisationnelle doit être sélectionnée')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Valide une période DHIS2
 */
export const validatePeriod = (period) => {
  const weeklyPattern = /^\d{4}W\d{1,2}$/
  const monthlyPattern = /^\d{6}$/
  const quarterlyPattern = /^\d{4}Q[1-4]$/
  
  return weeklyPattern.test(period) || 
         monthlyPattern.test(period) || 
         quarterlyPattern.test(period)
}

// ===== FORMATAGE =====

/**
 * Formate un nombre avec séparateurs de milliers
 */
export const formatNumber = (number, locale = 'fr-FR') => {
  if (typeof number !== 'number') return '0'
  return new Intl.NumberFormat(locale).format(number)
}

/**
 * Formate un pourcentage
 */
export const formatPercentage = (value, total, decimals = 1) => {
  if (!total || total === 0) return '0%'
  const percentage = (value / total) * 100
  return `${percentage.toFixed(decimals)}%`
}

/**
 * Formate une date en français
 */
export const formatDate = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  }
  
  return new Date(date).toLocaleDateString('fr-FR', defaultOptions)
}

/**
 * Formate une date/heure complète
 */
export const formatDateTime = (date) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ===== UTILITAIRES UI =====

/**
 * Obtient l'icône pour un type de maladie
 */
export const getDiseaseIcon = (disease) => {
  const icons = {
    polio: '🦴',
    measles: '🔴',
    yellowFever: '🟡',
    nnt: '👶'
  }
  return icons[disease] || '🏥'
}

/**
 * Obtient le label d'une maladie
 */
export const getDiseaseLabel = (disease) => {
  const diseaseConfig = DISEASES[disease.toUpperCase()]
  return diseaseConfig?.name || disease
}

/**
 * Génère une couleur aléatoire pour les graphiques
 */
export const generateChartColor = (index) => {
  return CHART_COLORS.PRIMARY[index % CHART_COLORS.PRIMARY.length]
}

/**
 * Convertit hex vers RGB
 */
export const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

// ===== UTILITAIRES EXPORT =====

/**
 * Génère un nom de fichier pour l'export
 */
export const generateFilename = (bulletin, format, extension) => {
  const sanitizedPeriod = bulletin.period.replace(/[^a-zA-Z0-9]/g, '-')
  const timestamp = new Date().toISOString().split('T')[0]
  return `bulletin-pev-${sanitizedPeriod}-${timestamp}${extension}`
}

/**
 * Convertit une image en base64
 */
export const imageToBase64 = (img) => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = img.width
  canvas.height = img.height
  ctx.drawImage(img, 0, 0)
  return canvas.toDataURL('image/png')
}

// ===== UTILITAIRES IA =====

/**
 * Nettoie et formate une question pour l'IA
 */
export const formatAIQuery = (query) => {
  return query
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
}

/**
 * Détermine le type de question pour l'IA
 */
export const categorizeAIQuery = (query) => {
  const lowerQuery = query.toLowerCase()
  
  if (lowerQuery.includes('polio') || lowerQuery.includes('pfa')) return 'polio'
  if (lowerQuery.includes('rougeole') || lowerQuery.includes('measles')) return 'measles'
  if (lowerQuery.includes('fièvre jaune') || lowerQuery.includes('yellow fever')) return 'yellowFever'
  if (lowerQuery.includes('tétanos') || lowerQuery.includes('tnn')) return 'tetanus'
  if (lowerQuery.includes('bulletin') || lowerQuery.includes('rapport')) return 'bulletin'
  if (lowerQuery.includes('export') || lowerQuery.includes('télécharg')) return 'export'
  if (lowerQuery.includes('tendance') || lowerQuery.includes('évolution')) return 'trends'
  if (lowerQuery.includes('alerte') || lowerQuery.includes('épidémie')) return 'alerts'
  
  return 'general'
}

// ===== UTILITAIRES GÉOGRAPHIQUES =====

/**
 * Calcule la distance entre deux points géographiques
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371 // Rayon de la Terre en km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

const toRad = (value) => {
  return value * Math.PI / 180
}

// ===== UTILITAIRES DE CACHE =====

/**
 * Cache simple pour les données
 */
class SimpleCache {
  constructor(ttl = 300000) { // 5 minutes par défaut
    this.cache = new Map()
    this.ttl = ttl
  }
  
  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    })
  }
  
  get(key) {
    const item = this.cache.get(key)
    if (!item) return null
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return item.value
  }
  
  clear() {
    this.cache.clear()
  }
}

export const dataCache = new SimpleCache()

// ===== UTILITAIRES ASYNC =====

/**
 * Retry une fonction avec backoff exponentiel
 */
export const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === maxRetries - 1) throw error
      
      const delay = baseDelay * Math.pow(2, i)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
}

/**
 * Debounce une fonction
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle une fonction
 */
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// ===== EXPORT DES UTILITAIRES =====

export default {
  // Dates et périodes
  getWeekNumber,
  formatPeriod,
  parsePeriod,
  getPeriodDates,
  formatPeriodDisplay,
  
  // Données
  getAlertLevel,
  getAlertColor,
  calculateTrend,
  aggregateByRegion,
  calculateStats,
  
  // Validation
  validateBulletinConfig,
  validatePeriod,
  
  // Formatage
  formatNumber,
  formatPercentage,
  formatDate,
  formatDateTime,
  
  // UI
  getDiseaseIcon,
  getDiseaseLabel,
  generateChartColor,
  hexToRgb,
  
  // Export
  generateFilename,
  imageToBase64,
  
  // IA
  formatAIQuery,
  categorizeAIQuery,
  
  // Géographie
  calculateDistance,
  
  // Cache
  dataCache,
  
  // Async
  retryWithBackoff,
  debounce,
  throttle
}
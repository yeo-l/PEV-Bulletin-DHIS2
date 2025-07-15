import { useState, useEffect, useCallback, useRef } from 'react'
import { useDataQuery, useDataMutation } from '@dhis2/app-runtime'
import { dataCache, debounce, retryWithBackoff } from '../utils/helpers'

/**
 * Hooks personnalisés pour le module Bulletin PEV
 */

// ===== HOOK POUR LA CONFIGURATION =====

/**
 * Hook pour gérer la configuration des bulletins
 */
export const useBulletinConfig = () => {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Récupération de la configuration
  const { data: configData, loading: configLoading, refetch } = useDataQuery({
    config: {
      resource: 'dataStore/bulletinPEV/config'
    }
  })

  // Mutation pour sauvegarder
  const [saveConfigMutation] = useDataMutation({
    resource: 'dataStore/bulletinPEV/config',
    type: 'create'
  })

  useEffect(() => {
    if (configData?.config) {
      setConfig(configData.config)
    }
    setLoading(configLoading)
  }, [configData, configLoading])

  const saveConfig = useCallback(async (newConfig) => {
    try {
      setLoading(true)
      await saveConfigMutation({ data: newConfig })
      setConfig(newConfig)
      setError(null)
      return { success: true }
    } catch (err) {
      setError(err.message)
      return { success: false, error: err.message }
    } finally {
      setLoading(false)
    }
  }, [saveConfigMutation])

  const updateConfig = useCallback((updates) => {
    setConfig(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    config,
    loading,
    error,
    saveConfig,
    updateConfig,
    refetch
  }
}

// ===== HOOK POUR LES DONNÉES DHIS2 =====

/**
 * Hook pour récupérer les données de surveillance PEV
 */
export const usePEVData = (disease, orgUnits, period) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchData = useCallback(async () => {
    if (!disease || !orgUnits || !period) return

    const cacheKey = `pev-${disease}-${orgUnits.join(',')}-${period}`
    const cached = dataCache.get(cacheKey)
    
    if (cached) {
      setData(cached)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Simulation d'appel API - à remplacer par vrais appels DHIS2
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockData = {
        disease,
        period,
        totalCases: Math.floor(Math.random() * 100),
        newCases: Math.floor(Math.random() * 20),
        confirmedCases: Math.floor(Math.random() * 15),
        regions: orgUnits.map(ou => ({
          id: ou,
          name: `Région ${ou}`,
          cases: Math.floor(Math.random() * 30)
        }))
      }

      dataCache.set(cacheKey, mockData)
      setData(mockData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [disease, orgUnits, period])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, refetch: fetchData }
}

// ===== HOOK POUR L'HISTORIQUE =====

/**
 * Hook pour gérer l'historique des bulletins
 */
export const useBulletinHistory = () => {
  const [bulletins, setBulletins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadHistory = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Simulation de chargement de l'historique
      const mockBulletins = Array.from({ length: 10 }, (_, i) => ({
        id: `bulletin_${i}`,
        period: `2024W${52 - i}`,
        generatedAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000),
        diseases: ['polio', 'measles'],
        totalCases: Math.floor(Math.random() * 100)
      }))

      setBulletins(mockBulletins)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const deleteBulletin = useCallback(async (bulletinId) => {
    try {
      setBulletins(prev => prev.filter(b => b.id !== bulletinId))
      return { success: true }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }, [])

  return {
    bulletins,
    loading,
    error,
    loadHistory,
    deleteBulletin
  }
}

// ===== HOOK POUR L'ASSISTANT IA =====

/**
 * Hook pour gérer l'assistant IA
 */
export const useAIAssistant = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Bonjour! Je suis votre assistant IA pour les bulletins PEV. Comment puis-je vous aider?',
      timestamp: new Date()
    }
  ])
  const [isTyping, setIsTyping] = useState(false)

  const sendMessage = useCallback(async (content) => {
    // Ajouter le message utilisateur
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content,
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)

    try {
      // Simulation de réponse IA
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const botResponse = generateAIResponse(content)
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: botResponse,
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Désolé, une erreur est survenue. Pouvez-vous reformuler votre question?',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([{
      id: 1,
      type: 'bot',
      content: 'Conversation effacée. Comment puis-je vous aider?',
      timestamp: new Date()
    }])
  }, [])

  return {
    messages,
    isTyping,
    sendMessage,
    clearMessages
  }
}

// Fonction helper pour générer des réponses IA
const generateAIResponse = (query) => {
  const lowerQuery = query.toLowerCase()
  
  if (lowerQuery.includes('polio')) {
    return 'Pour la surveillance de la poliomyélite, les indicateurs clés sont le taux de notification PFA (≥1/100 000 enfants <15 ans) et la proportion de cas avec 2 échantillons de selles. Voulez-vous analyser les données actuelles?'
  }
  
  if (lowerQuery.includes('rougeole')) {
    return 'Concernant la rougeole, surveillons la couverture vaccinale (objectif ≥95%) et les délais d\'investigation (<24h). Quelle région vous intéresse?'
  }
  
  if (lowerQuery.includes('bulletin')) {
    return 'Je peux vous aider à configurer votre bulletin. Voulez-vous modifier les indicateurs, changer le format ou planifier la génération automatique?'
  }
  
  return 'Je peux vous aider avec l\'analyse des données PEV, la configuration des bulletins, et l\'interprétation des indicateurs. Pouvez-vous être plus spécifique?'
}

// ===== HOOK POUR LA RECHERCHE AVEC DEBOUNCE =====

/**
 * Hook pour la recherche avec debounce
 */
export const useDebounceSearch = (searchFn, delay = 300) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  
  const debouncedSearch = useCallback(
    debounce(async (searchQuery) => {
      if (!searchQuery.trim()) {
        setResults([])
        setLoading(false)
        return
      }
      
      setLoading(true)
      try {
        const results = await searchFn(searchQuery)
        setResults(results)
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
      } finally {
        setLoading(false)
      }
    }, delay),
    [searchFn, delay]
  )

  useEffect(() => {
    debouncedSearch(query)
  }, [query, debouncedSearch])

  return {
    query,
    setQuery,
    results,
    loading
  }
}

// ===== HOOK POUR LES NOTIFICATIONS =====

/**
 * Hook pour gérer les notifications
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([])

  const addNotification = useCallback((notification) => {
    const id = Date.now()
    const newNotification = {
      id,
      type: 'info',
      duration: 5000,
      ...notification
    }
    
    setNotifications(prev => [...prev, newNotification])
    
    // Auto-suppression après la durée spécifiée
    if (newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id)
      }, newNotification.duration)
    }
    
    return id
  }, [])

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  return {
    notifications,
    addNotification,
    removeNotification,
    clearNotifications
  }
}

// ===== HOOK POUR LE STOCKAGE LOCAL =====

/**
 * Hook pour le stockage local avec synchronisation
 */
export const useLocalStorage = (key, initialValue) => {
  // Récupérer la valeur initiale du localStorage
  const [storedValue, setStoredValue] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const item = window.localStorage.getItem(key)
        return item ? JSON.parse(item) : initialValue
      }
      return initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // Fonction pour mettre à jour la valeur
  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  return [storedValue, setValue]
}

// ===== HOOK POUR LES DONNÉES EN TEMPS RÉEL =====

/**
 * Hook pour les données en temps réel avec polling
 */
export const useRealTimeData = (fetchFn, interval = 60000) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  const fetchData = useCallback(async () => {
    try {
      setError(null)
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    fetchData()
    
    intervalRef.current = setInterval(fetchData, interval)
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [fetchData, interval])

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const startPolling = useCallback(() => {
    if (!intervalRef.current) {
      intervalRef.current = setInterval(fetchData, interval)
    }
  }, [fetchData, interval])

  return {
    data,
    loading,
    error,
    stopPolling,
    startPolling,
    refetch: fetchData
  }
}

// ===== HOOK POUR LA GESTION DES ERREURS =====

/**
 * Hook pour la gestion centralisée des erreurs
 */
export const useErrorHandler = () => {
  const [errors, setErrors] = useState([])

  const addError = useCallback((error, context = '') => {
    const errorInfo = {
      id: Date.now(),
      message: error.message || error,
      context,
      timestamp: new Date(),
      stack: error.stack
    }
    
    setErrors(prev => [...prev, errorInfo])
    
    // Log automatique
    console.error(`[${context}]`, error)
    
    return errorInfo.id
  }, [])

  const removeError = useCallback((id) => {
    setErrors(prev => prev.filter(e => e.id !== id))
  }, [])

  const clearErrors = useCallback(() => {
    setErrors([])
  }, [])

  return {
    errors,
    addError,
    removeError,
    clearErrors
  }
}

// ===== HOOK POUR LES PERMISSIONS =====

/**
 * Hook pour vérifier les permissions utilisateur
 */
export const usePermissions = () => {
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulation de récupération des permissions
    const mockPermissions = [
      'F_BULLETIN_CONFIG',
      'F_BULLETIN_GENERATE', 
      'F_BULLETIN_VIEW'
    ]
    
    setPermissions(mockPermissions)
    setLoading(false)
  }, [])

  const hasPermission = useCallback((permission) => {
    return permissions.includes(permission)
  }, [permissions])

  const hasAnyPermission = useCallback((permissionList) => {
    return permissionList.some(permission => permissions.includes(permission))
  }, [permissions])

  const hasAllPermissions = useCallback((permissionList) => {
    return permissionList.every(permission => permissions.includes(permission))
  }, [permissions])

  return {
    permissions,
    loading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions
  }
}

// Export de tous les hooks
export default {
  useBulletinConfig,
  usePEVData,
  useBulletinHistory,
  useAIAssistant,
  useDebounceSearch,
  useNotifications,
  useLocalStorage,
  useRealTimeData,
  useErrorHandler,
  usePermissions
}
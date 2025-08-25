import { useState, useCallback } from 'react'

/**
 * Hook personnalisé pour gérer l'état global des bulletins PEV
 * Optimise la gestion d'état et évite les re-renders inutiles
 */
export const useBulletinState = () => {
  const [bulletinData, setBulletinData] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('')

  const updateBulletinData = useCallback((data) => {
    setBulletinData(data)
  }, [])

  const setGeneratingState = useCallback((generating) => {
    setIsGenerating(generating)
  }, [])

  const setErrorState = useCallback((errorMessage) => {
    setError(errorMessage)
  }, [])

  const updateSelectedPeriod = useCallback((period) => {
    setSelectedPeriod(period)
  }, [])

  const resetState = useCallback(() => {
    setBulletinData(null)
    setIsGenerating(false)
    setError(null)
    setSelectedPeriod('')
  }, [])

  return {
    bulletinData,
    isGenerating,
    error,
    selectedPeriod,
    updateBulletinData,
    setGeneratingState,
    setErrorState,
    updateSelectedPeriod,
    resetState
  }
}

export default useBulletinState
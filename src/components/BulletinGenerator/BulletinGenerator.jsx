import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { 
  Card, 
  Button,
  Tab,
  TabBar,
  CircularLoader,
  SingleSelect,
  NoticeBox
} from '@dhis2/ui'
import { useDataQuery } from '@dhis2/app-runtime'
import { 
  Download, 
  Eye, 
  FileText, 
  BarChart3, 
  Calendar,
  PlayCircle
} from 'lucide-react'
import BulletinPreview from './BulletinPreview'
import DataVisualization from './DataVisualization'
import ExportService from '../../services/ExportService'
import DHIS2Service from '../../services/DHIS2Service'

const BulletinGenerator = () => {
  const [activeTab, setActiveTab] = useState('preview')
  const [bulletinData, setBulletinData] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState('')
  const [error, setError] = useState(null)

  // Utilisation de useMemo pour éviter de recréer les services à chaque render
  const dhis2Service = useMemo(() => new DHIS2Service(), [])
  const exportService = useMemo(() => new ExportService(), [])

  // Charger la configuration sauvegardée
  const { data: configData, loading: configLoading } = useDataQuery({
    config: {
      resource: 'dataStore/bulletinPEV/config'
    }
  })

  const generatePeriodOptions = () => {
    const periods = []
    const now = new Date()
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(now)
      date.setDate(date.getDate() - (i * 7))
      const year = date.getFullYear()
      const week = getWeekNumber(date)
      
      periods.push({
        value: `${year}W${week}`,
        label: `Semaine ${week} - ${year}`
      })
    }
    
    return periods
  }

  const getWeekNumber = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1))
    return Math.ceil((((d - yearStart) / 86400000) + 1)/7)
  }

  // Générer les données du bulletin
  const generateBulletinData = async () => {
    setIsGenerating(true)
    setError(null)
    
    try {
      const config = configData?.config
      if (!config) {
        throw new Error('Configuration non trouvée')
      }

      // Récupérer les données pour chaque maladie
      const diseasePromises = config.diseases.map(async (disease) => {
        const data = await fetchDiseaseData(disease, selectedPeriod, config.orgUnits)
        return { disease, ...data }
      })

      const diseaseData = await Promise.all(diseasePromises)

      // Récupérer les indicateurs
      const indicatorData = config.indicators.length > 0 ? 
        await fetchIndicatorData(config.indicators, selectedPeriod, config.orgUnits) : []

      // Récupérer les favoris
      const favoritesData = config.favorites.length > 0 ?
        await fetchFavoritesData(config.favorites, selectedPeriod) : []

      const bulletin = {
        id: Date.now(),
        period: selectedPeriod,
        generatedAt: new Date(),
        diseases: diseaseData,
        indicators: indicatorData,
        favorites: favoritesData,
        config,
        summary: generateSummary(diseaseData)
      }

      setBulletinData(bulletin)
      
      // Sauvegarder dans l'historique
      await saveBulletinToHistory(bulletin)
      
    } catch (error) {
      setError(`Erreur lors de la génération: ${error.message}`)
      console.error('Erreur génération bulletin:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const fetchDiseaseData = async (disease, period, orgUnits) => {
    try {
      const programId = getDiseaseProgram(disease)
      const { startDate, endDate } = getPeriodDates(period)
      
      // Simulation de données - à remplacer par vrais appels API
      const simulatedData = {
        totalCases: Math.floor(Math.random() * 100) + 10,
        newCases: Math.floor(Math.random() * 20) + 1,
        confirmedCases: Math.floor(Math.random() * 15) + 1,
        suspectedCases: Math.floor(Math.random() * 25) + 5,
        regions: generateRegionalData(orgUnits),
        trends: generateTrendData(),
        ageGroups: generateAgeGroupData(),
        genderDistribution: generateGenderData()
      }
      
      return simulatedData
    } catch (error) {
      console.error(`Erreur récupération données ${disease}:`, error)
      return {
        totalCases: 0,
        newCases: 0,
        confirmedCases: 0,
        suspectedCases: 0,
        regions: [],
        trends: [],
        ageGroups: [],
        genderDistribution: { male: 0, female: 0 }
      }
    }
  }

  const fetchIndicatorData = async (indicators, period, orgUnits) => {
    try {
      // Simulation de données d'indicateurs
      return indicators.map(id => ({
        id,
        name: `Indicateur ${id.slice(-6)}`,
        value: Math.floor(Math.random() * 100),
        target: 80,
        trend: Math.random() > 0.5 ? 'up' : 'down',
        percentage: (Math.random() * 100).toFixed(1)
      }))
    } catch (error) {
      console.error('Erreur récupération indicateurs:', error)
      return []
    }
  }

  const fetchFavoritesData = async (favorites, period) => {
    try {
      return favorites.map(id => ({
        id,
        name: `Graphique ${id.slice(-6)}`,
        type: 'chart',
        data: generateChartData(),
        config: { type: 'line', colors: ['#1976d2', '#4caf50'] }
      }))
    } catch (error) {
      console.error('Erreur récupération favoris:', error)
      return []
    }
  }

  const generateRegionalData = (orgUnits) => {
    const regions = orgUnits?.slice(0, 5) || [
      { id: '1', displayName: 'Nord' },
      { id: '2', displayName: 'Sud' },
      { id: '3', displayName: 'Est' },
      { id: '4', displayName: 'Ouest' },
      { id: '5', displayName: 'Centre' }
    ]
    
    return regions.map(region => ({
      id: region.id,
      name: region.displayName,
      cases: Math.floor(Math.random() * 30),
      incidence: (Math.random() * 10).toFixed(2),
      population: Math.floor(Math.random() * 500000) + 100000
    }))
  }

  const generateTrendData = () => {
    return Array.from({ length: 12 }, (_, i) => ({
      week: `S${i + 1}`,
      cases: Math.floor(Math.random() * 50),
      confirmed: Math.floor(Math.random() * 30)
    }))
  }

  const generateAgeGroupData = () => {
    return [
      { group: '0-5 ans', cases: Math.floor(Math.random() * 20) },
      { group: '6-15 ans', cases: Math.floor(Math.random() * 15) },
      { group: '16-50 ans', cases: Math.floor(Math.random() * 25) },
      { group: '50+ ans', cases: Math.floor(Math.random() * 10) }
    ]
  }

  const generateGenderData = () => ({
    male: Math.floor(Math.random() * 50) + 25,
    female: Math.floor(Math.random() * 50) + 25
  })

  const generateChartData = () => {
    return Array.from({ length: 12 }, (_, i) => ({
      month: `Mois ${i + 1}`,
      value: Math.floor(Math.random() * 100),
      target: 80
    }))
  }

  const generateSummary = (diseases) => {
    const totalCases = diseases.reduce((sum, d) => sum + d.newCases, 0)
    const alerts = diseases.filter(d => d.newCases > 15)
    
    return {
      totalNewCases: totalCases,
      alertDiseases: alerts.map(d => d.disease),
      keyFindings: [
        `${totalCases} nouveaux cas détectés cette semaine`,
        alerts.length > 0 ? `Alerte sur ${alerts.length} maladie(s)` : 'Situation stable',
        'Surveillance continue recommandée'
      ]
    }
  }

  const getDiseaseProgram = (disease) => {
    const programs = {
      polio: 'POLIO_PROGRAM_ID',
      measles: 'MEASLES_PROGRAM_ID',
      yellowFever: 'YELLOW_FEVER_PROGRAM_ID',
      nnt: 'NNT_PROGRAM_ID'
    }
    return programs[disease]
  }

  const getPeriodDates = (period) => {
    // Format: 2024W15
    const [year, week] = period.split('W')
    const startDate = new Date(year, 0, 1 + (week - 1) * 7)
    const endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + 6)
    
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    }
  }

  const saveBulletinToHistory = async (bulletin) => {
    try {
      const historyKey = `history_${bulletin.id}`
      await dhis2Service.saveDataStoreValue('bulletinPEV', historyKey, bulletin)
    } catch (error) {
      console.warn('Erreur sauvegarde historique:', error)
    }
  }

  const handleExport = async (format) => {
    if (!bulletinData) return
    
    try {
      switch (format) {
        case 'pdf':
          await exportService.exportToPDF(bulletinData)
          break
        case 'word':
          await exportService.exportToWord(bulletinData)
          break
        case 'powerpoint':
          await exportService.exportToPowerPoint(bulletinData)
          break
      }
    } catch (error) {
      setError(`Erreur export ${format}: ${error.message}`)
    }
  }

  useEffect(() => {
    // Définir la période courante par défaut
    const now = new Date()
    const year = now.getFullYear()
    const week = getWeekNumber(now)
    setSelectedPeriod(`${year}W${week}`)
  }, [])

  if (configLoading) {
    return <div className="flex justify-center p-8">Chargement de la configuration...</div>
  }

  if (!configData?.config) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Configuration requise
          </h3>
          <p className="text-gray-600 mb-4">
            Veuillez d'abord configurer votre bulletin dans l'onglet Paramétrage.
          </p>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Générateur de Bulletin PEV
        </h1>
        <div className="flex gap-3">
          <Button 
            primary 
            onClick={generateBulletinData}
            loading={isGenerating}
            icon={<PlayCircle size={16} />}
            disabled={!selectedPeriod}
          >
            Générer Bulletin
          </Button>
          {bulletinData && (
            <>
              <Button 
                secondary 
                onClick={() => handleExport('pdf')}
                icon={<Download size={16} />}
              >
                PDF
              </Button>
              <Button 
                secondary 
                onClick={() => handleExport('word')}
                icon={<Download size={16} />}
              >
                Word
              </Button>
              <Button 
                secondary 
                onClick={() => handleExport('powerpoint')}
                icon={<Download size={16} />}
              >
                PowerPoint
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <NoticeBox title={error} error />
      )}

      {/* Sélection de période */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <Calendar size={20} className="text-gray-500" />
          <div className="flex-1">
            <SingleSelect
              label="Période du bulletin"
              selected={selectedPeriod}
              onChange={({ selected }) => setSelectedPeriod(selected)}
              options={generatePeriodOptions()}
              placeholder="Sélectionner une période..."
            />
          </div>
        </div>
      </Card>

      {isGenerating && (
        <Card className="p-8">
          <div className="flex items-center justify-center">
            <CircularLoader />
            <span className="ml-3">Génération du bulletin en cours...</span>
          </div>
        </Card>
      )}

      {bulletinData && (
        <>
          <TabBar>
            <Tab 
              selected={activeTab === 'preview'}
              onClick={() => setActiveTab('preview')}
            >
              <Eye size={16} className="mr-2" />
              Aperçu
            </Tab>
            <Tab 
              selected={activeTab === 'data'}
              onClick={() => setActiveTab('data')}
            >
              <BarChart3 size={16} className="mr-2" />
              Visualisations
            </Tab>
          </TabBar>

          <div className="mt-6">
            {activeTab === 'preview' && (
              <BulletinPreview data={bulletinData} />
            )}
            {activeTab === 'data' && (
              <DataVisualization data={bulletinData} />
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default BulletinGenerator
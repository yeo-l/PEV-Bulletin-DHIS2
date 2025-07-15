import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Button,
  InputField,
  SingleSelect,
  MultiSelect,
  Checkbox,
  NoticeBox
} from '@dhis2/ui'
import { useDataQuery, useDataMutation } from '@dhis2/app-runtime'
import { Save, Plus, Trash2 } from 'lucide-react'

const BulletinConfig = () => {
  const [config, setConfig] = useState({
    name: '',
    diseases: [],
    indicators: [],
    favorites: [],
    orgUnits: [],
    period: 'weekly',
    template: 'standard',
    autoGenerate: false
  })

  const [saveStatus, setSaveStatus] = useState(null)

  // Requêtes DHIS2
  const { loading: loadingIndicators, data: indicatorsData } = useDataQuery({
    indicators: {
      resource: 'indicators',
      params: {
        fields: 'id,displayName,description',
        paging: false,
        filter: 'indicatorType.name:like:Immunization'
      }
    }
  })

  const { data: favoritesData } = useDataQuery({
    favorites: {
      resource: 'visualizations',
      params: {
        fields: 'id,displayName,type',
        paging: false
      }
    }
  })

  const { data: orgUnitsData } = useDataQuery({
    orgUnits: {
      resource: 'organisationUnits',
      params: {
        fields: 'id,displayName,level',
        level: '1,2,3',
        paging: false
      }
    }
  })

  const { data: existingConfig } = useDataQuery({
    config: {
      resource: 'dataStore/bulletinPEV/config'
    }
  })

  const [saveConfig] = useDataMutation({
    resource: 'dataStore/bulletinPEV/config',
    type: 'create'
  })

  useEffect(() => {
    if (existingConfig?.config) {
      setConfig(existingConfig.config)
    }
  }, [existingConfig])

  const diseases = [
    { value: 'polio', label: 'Poliomyélite (PFA)' },
    { value: 'measles', label: 'Rougeole' },
    { value: 'yellowFever', label: 'Fièvre Jaune' },
    { value: 'nnt', label: 'Tétanos Néonatal (TNN)' }
  ]

  const templates = [
    { value: 'standard', label: 'Standard' },
    { value: 'ministry', label: 'Ministère de la Santé' },
    { value: 'partners', label: 'Partenaires Techniques' },
    { value: 'public', label: 'Communication Publique' }
  ]

  const periods = [
    { value: 'weekly', label: 'Hebdomadaire' },
    { value: 'monthly', label: 'Mensuel' },
    { value: 'quarterly', label: 'Trimestriel' }
  ]

  const handleSaveConfig = async () => {
    try {
      await saveConfig({ data: config })
      setSaveStatus({ type: 'success', message: 'Configuration sauvegardée avec succès!' })
      setTimeout(() => setSaveStatus(null), 3000)
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'Erreur lors de la sauvegarde' })
      setTimeout(() => setSaveStatus(null), 3000)
    }
  }

  const handleDiseaseChange = (disease, checked) => {
    if (checked) {
      setConfig({
        ...config,
        diseases: [...config.diseases, disease]
      })
    } else {
      setConfig({
        ...config,
        diseases: config.diseases.filter(d => d !== disease)
      })
    }
  }

  if (loadingIndicators) {
    return <div className="flex justify-center p-8">Chargement des données...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Paramétrage du Bulletin PEV
        </h1>
        <Button 
          primary 
          onClick={handleSaveConfig} 
          icon={<Save size={16} />}
          disabled={!config.name || config.diseases.length === 0}
        >
          Sauvegarder
        </Button>
      </div>

      {saveStatus && (
        <NoticeBox 
          title={saveStatus.message}
          valid={saveStatus.type === 'success'}
          error={saveStatus.type === 'error'}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration de base */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Configuration de base</h3>
          
          <div className="space-y-4">
            <InputField
              label="Nom du bulletin"
              value={config.name}
              onChange={({ value }) => setConfig({...config, name: value})}
              placeholder="Ex: Bulletin Hebdomadaire PEV - Semaine 15"
              required
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Maladies surveillées *
              </label>
              <div className="space-y-2">
                {diseases.map(disease => (
                  <Checkbox
                    key={disease.value}
                    label={disease.label}
                    checked={config.diseases.includes(disease.value)}
                    onChange={({ checked }) => handleDiseaseChange(disease.value, checked)}
                  />
                ))}
              </div>
            </div>

            <SingleSelect
              label="Fréquence de génération"
              selected={config.period}
              onChange={({ selected }) => setConfig({...config, period: selected})}
              options={periods}
            />

            <SingleSelect
              label="Modèle de présentation"
              selected={config.template}
              onChange={({ selected }) => setConfig({...config, template: selected})}
              options={templates}
            />
          </div>
        </Card>

        {/* Indicateurs et Favoris */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Indicateurs et Visualisations</h3>
          
          <div className="space-y-4">
            <MultiSelect
              label="Indicateurs DHIS2"
              selected={config.indicators}
              onChange={({ selected }) => setConfig({...config, indicators: selected})}
              options={indicatorsData?.indicators?.indicators?.map(ind => ({
                value: ind.id,
                label: ind.displayName
              })) || []}
              placeholder="Sélectionner les indicateurs..."
            />

            <MultiSelect
              label="Favoris (Graphiques/Tableaux)"
              selected={config.favorites}
              onChange={({ selected }) => setConfig({...config, favorites: selected})}
              options={favoritesData?.favorites?.visualizations?.map(fav => ({
                value: fav.id,
                label: `${fav.displayName} (${fav.type})`
              })) || []}
              placeholder="Sélectionner les favoris..."
            />

            <MultiSelect
              label="Unités organisationnelles"
              selected={config.orgUnits}
              onChange={({ selected }) => setConfig({...config, orgUnits: selected})}
              options={orgUnitsData?.orgUnits?.organisationUnits?.map(ou => ({
                value: ou.id,
                label: ou.displayName
              })) || []}
              placeholder="Sélectionner les zones géographiques..."
            />
          </div>
        </Card>
      </div>

      {/* Automatisation */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Options d'automatisation</h3>
        
        <div className="space-y-4">
          <Checkbox
            label="Génération automatique des bulletins"
            checked={config.autoGenerate}
            onChange={({ checked }) => setConfig({...config, autoGenerate: checked})}
          />
          
          {config.autoGenerate && (
            <div className="ml-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 mb-3">
                Le bulletin sera généré automatiquement selon la fréquence sélectionnée.
              </p>
              <div className="space-y-2">
                <p className="text-xs text-blue-600">
                  • Hebdomadaire: chaque lundi à 8h00
                </p>
                <p className="text-xs text-blue-600">
                  • Mensuel: le 1er de chaque mois à 8h00
                </p>
                <p className="text-xs text-blue-600">
                  • Trimestriel: le 1er jour du trimestre à 8h00
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default BulletinConfig
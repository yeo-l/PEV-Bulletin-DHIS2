import React from 'react'
import { Card } from '@dhis2/ui'
import { Calendar, MapPin, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'

const BulletinPreview = ({ data }) => {
  const { period, generatedAt, diseases, config, summary, indicators } = data

  const diseaseLabels = {
    polio: 'Poliomyélite',
    measles: 'Rougeole',
    yellowFever: 'Fièvre Jaune',
    nnt: 'Tétanos Néonatal'
  }

  const formatPeriod = (period) => {
    const [year, week] = period.split('W')
    return `Semaine ${week}, ${year}`
  }

  const getAlertLevel = (disease) => {
    if (disease.newCases > 20) return 'high'
    if (disease.newCases > 10) return 'medium'
    return 'low'
  }

  const getAlertColor = (level) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200'
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200'
      default: return 'text-green-600 bg-green-50 border-green-200'
    }
  }

  const getAlertIcon = (level) => {
    switch (level) {
      case 'high': return <AlertTriangle size={16} />
      case 'medium': return <TrendingUp size={16} />
      default: return <CheckCircle size={16} />
    }
  }

  return (
    <Card className="max-w-6xl mx-auto">
      <div className="bg-white p-8 shadow-sm">
        
        {/* En-tête officiel */}
        <div className="border-b-2 border-blue-600 pb-6 mb-8">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">PEV</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-blue-900 leading-tight">
                    BULLETIN HEBDOMADAIRE
                  </h1>
                  <h2 className="text-xl text-blue-700">
                    Surveillance Épidémiologique PEV
                  </h2>
                </div>
              </div>
              <p className="text-gray-600 font-medium">
                Programme Élargi de Vaccination - Surveillance des Maladies à Prévention Vaccinale
              </p>
            </div>
            
            <div className="text-right text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={16} />
                <span className="font-medium">Période:</span>
                <span>{formatPeriod(period)}</span>
              </div>
              <div className="text-xs">
                Généré le: {generatedAt.toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Points saillants */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="text-blue-600" size={24} />
            Points Saillants de la Semaine
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">Total Nouveaux Cas</h3>
              <p className="text-3xl font-bold text-blue-600">{summary.totalNewCases}</p>
              <p className="text-sm text-blue-700">Cette semaine</p>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">Maladies Surveillées</h3>
              <p className="text-3xl font-bold text-green-600">{diseases.length}</p>
              <p className="text-sm text-green-700">En surveillance active</p>
            </div>
            
            <div className={`p-4 rounded-lg border ${
              summary.alertDiseases.length > 0 ? 
              'bg-gradient-to-br from-red-50 to-red-100 border-red-200' :
              'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
            }`}>
              <h3 className={`font-semibold mb-2 ${
                summary.alertDiseases.length > 0 ? 'text-red-900' : 'text-green-900'
              }`}>
                Niveau d'Alerte
              </h3>
              <p className={`text-3xl font-bold ${
                summary.alertDiseases.length > 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {summary.alertDiseases.length}
              </p>
              <p className={`text-sm ${
                summary.alertDiseases.length > 0 ? 'text-red-700' : 'text-green-700'
              }`}>
                {summary.alertDiseases.length > 0 ? 'Alerte(s) active(s)' : 'Situation stable'}
              </p>
            </div>
          </div>

          {/* Messages clés */}
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
            <ul className="space-y-2">
              {summary.keyFindings.map((finding, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">•</span>
                  <span className="text-blue-900">{finding}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Données par maladie */}
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Surveillance par Maladie
          </h2>
          
          {diseases.map((disease, index) => {
            const alertLevel = getAlertLevel(disease)
            const alertColor = getAlertColor(alertLevel)
            
            return (
              <div key={disease.disease} className="border border-gray-200 rounded-xl overflow-hidden">
                
                {/* En-tête de la maladie */}
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">
                      {diseaseLabels[disease.disease] || disease.disease}
                    </h3>
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${alertColor}`}>
                      {getAlertIcon(alertLevel)}
                      <span className="text-sm font-medium">
                        {alertLevel === 'high' ? 'Alerte élevée' :
                         alertLevel === 'medium' ? 'Surveillance renforcée' : 'Situation normale'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Statistiques principales */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Données épidémiologiques</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Nouveaux cas</p>
                          <p className="text-2xl font-bold text-blue-600">{disease.newCases}</p>
                          <p className="text-xs text-gray-500">Cette semaine</p>
                        </div>
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Total cumulé</p>
                          <p className="text-2xl font-bold text-gray-800">{disease.totalCases}</p>
                          <p className="text-xs text-gray-500">Depuis le début</p>
                        </div>
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Cas confirmés</p>
                          <p className="text-2xl font-bold text-green-600">{disease.confirmedCases}</p>
                          <p className="text-xs text-gray-500">
                            {disease.totalCases > 0 ? 
                              `${((disease.confirmedCases / disease.totalCases) * 100).toFixed(1)}% du total` :
                              'Aucun cas'
                            }
                          </p>
                        </div>
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Cas suspects</p>
                          <p className="text-2xl font-bold text-orange-600">{disease.suspectedCases}</p>
                          <p className="text-xs text-gray-500">En investigation</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Répartition géographique */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <MapPin size={18} />
                        Répartition géographique
                      </h4>
                      <div className="space-y-3">
                        {disease.regions?.slice(0, 6).map((region, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-medium text-gray-800">{region.name}</span>
                            <div className="flex items-center gap-4">
                              <span className="text-lg font-bold text-blue-600">{region.cases}</span>
                              <span className="text-sm text-gray-600">
                                {region.incidence}/100k hab
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Évolution */}
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Évolution:</strong> 
                          {disease.trends && disease.trends.length >= 2 ? (
                            (() => {
                              const current = disease.newCases
                              const previous = disease.trends[disease.trends.length - 2]?.cases || 0
                              const change = current - previous
                              const trend = change > 0 ? 'hausse' : change < 0 ? 'baisse' : 'stable'
                              return ` ${trend} de ${Math.abs(change)} cas par rapport à la semaine précédente`
                            })()
                          ) : (
                            ' Données de tendance non disponibles'
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Indicateurs de performance */}
        {indicators && indicators.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Indicateurs de Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {indicators.map((indicator, index) => (
                <div key={indicator.id} className="bg-white border border-gray-200 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">{indicator.name}</h4>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-2xl font-bold text-blue-600">{indicator.value}%</span>
                    <span className={`text-sm px-2 py-1 rounded ${
                      indicator.value >= (indicator.target || 95) ? 
                      'bg-green-100 text-green-800' : 
                      'bg-red-100 text-red-800'
                    }`}>
                      {indicator.value >= (indicator.target || 95) ? 'Atteint' : 'Non atteint'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        indicator.value >= (indicator.target || 95) ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(indicator.value, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Cible: {indicator.target || 95}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommandations */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
          <h2 className="text-2xl font-bold text-blue-900 mb-4">
            Recommandations et Actions Prioritaires
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-blue-800 mb-3">Actions immédiates</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Renforcer la surveillance active dans les zones à risque</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Investiguer tous les cas suspects dans les 48h</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Assurer la complétude des échantillons biologiques</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-blue-800 mb-3">Surveillance continue</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Maintenir la couverture vaccinale ≥95%</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Intensifier la sensibilisation communautaire</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-1">→</span>
                  <span className="text-blue-900">Renforcer la formation du personnel de santé</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Pied de page */}
        <div className="mt-12 pt-6 border-t-2 border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <div>
              <p className="font-medium">Programme Élargi de Vaccination (PEV)</p>
              <p>Bulletin généré automatiquement via DHIS2</p>
            </div>
            <div className="text-right">
              <p>Pour plus d'informations, contactez:</p>
              <p className="font-medium">Équipe de Surveillance Épidémiologique</p>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span className="text-blue-800 text-sm font-medium">
                Prochain bulletin prévu: {(() => {
                  const nextWeek = new Date()
                  nextWeek.setDate(nextWeek.getDate() + 7)
                  return nextWeek.toLocaleDateString('fr-FR')
                })()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default BulletinPreview
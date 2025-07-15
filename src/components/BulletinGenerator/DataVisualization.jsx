import React from 'react'
import { Card } from '@dhis2/ui'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const DataVisualization = ({ data }) => {
  const { diseases, indicators, favorites } = data

  const colors = ['#1976d2', '#4caf50', '#ff9800', '#f44336', '#9c27b0']

  const diseaseLabels = {
    polio: 'Poliomyélite',
    measles: 'Rougeole',
    yellowFever: 'Fièvre Jaune',
    nnt: 'Tétanos Néonatal'
  }

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Vue d'ensemble des cas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Graphique en barres - Nouveaux cas par maladie */}
          <div className="h-80">
            <h3 className="text-lg font-medium mb-3">Nouveaux cas par maladie</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diseases.map(d => ({
                name: diseaseLabels[d.disease] || d.disease,
                nouveaux: d.newCases,
                confirmes: d.confirmedCases,
                suspects: d.suspectedCases
              }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="nouveaux" fill="#1976d2" name="Nouveaux cas" />
                <Bar dataKey="confirmes" fill="#4caf50" name="Confirmés" />
                <Bar dataKey="suspects" fill="#ff9800" name="Suspects" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Graphique en secteurs - Répartition des cas */}
          <div className="h-80">
            <h3 className="text-lg font-medium mb-3">Répartition des nouveaux cas</h3>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={diseases.map(d => ({
                    name: diseaseLabels[d.disease] || d.disease,
                    value: d.newCases
                  }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {diseases.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Tendances par maladie */}
      {diseases.map((disease, index) => (
        <Card key={disease.disease} className="p-6">
          <h2 className="text-xl font-semibold mb-4">
            {diseaseLabels[disease.disease] || disease.disease} - Analyses détaillées
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Évolution temporelle */}
            <div className="h-80">
              <h3 className="text-lg font-medium mb-3">Évolution des cas (12 dernières semaines)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={disease.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="cases" 
                    stroke={colors[index % colors.length]} 
                    strokeWidth={2}
                    name="Cas détectés"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="confirmed" 
                    stroke="#4caf50" 
                    strokeWidth={2}
                    name="Cas confirmés"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Répartition par groupe d'âge */}
            <div className="h-80">
              <h3 className="text-lg font-medium mb-3">Répartition par groupe d'âge</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={disease.ageGroups} layout="vericalLayout">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="group" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="cases" fill={colors[index % colors.length]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Répartition géographique */}
            <div className="col-span-1 lg:col-span-2">
              <h3 className="text-lg font-medium mb-3">Répartition géographique</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Tableau des régions */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Région</th>
                        <th className="text-right py-2">Cas</th>
                        <th className="text-right py-2">Incidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {disease.regions.map((region, idx) => (
                        <tr key={idx} className="border-b border-gray-200">
                          <td className="py-2">{region.name}</td>
                          <td className="text-right py-2 font-medium">{region.cases}</td>
                          <td className="text-right py-2">{region.incidence}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Graphique en barres horizontales */}
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={disease.regions} 
                      layout="horizontal"
                      margin={{ left: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={60} />
                      <Tooltip />
                      <Bar dataKey="cases" fill={colors[index % colors.length]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Répartition par sexe */}
            <div className="h-60">
              <h3 className="text-lg font-medium mb-3">Répartition par sexe</h3>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Masculin', value: disease.genderDistribution.male },
                      { name: 'Féminin', value: disease.genderDistribution.female }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#1976d2" />
                    <Cell fill="#ff4081" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Indicateurs de performance */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium mb-3">Indicateurs de performance</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Taux de confirmation:</span>
                  <span className="font-medium">
                    {disease.totalCases > 0 ? 
                      ((disease.confirmedCases / disease.totalCases) * 100).toFixed(1) + '%' : 
                      '0%'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Évolution vs semaine précédente:</span>
                  <span className={`font-medium ${
                    disease.newCases > (disease.trends?.[disease.trends.length - 2]?.cases || 0) ? 
                    'text-red-600' : 'text-green-600'
                  }`}>
                    {disease.newCases > (disease.trends?.[disease.trends.length - 2]?.cases || 0) ? 
                      '↗️ +' : '↘️ '
                    }
                    {Math.abs(disease.newCases - (disease.trends?.[disease.trends.length - 2]?.cases || 0))} cas
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Région la plus touchée:</span>
                  <span className="font-medium">
                    {disease.regions.reduce((max, region) => 
                      region.cases > max.cases ? region : max, 
                      disease.regions[0] || { name: 'N/A', cases: 0 }
                    ).name}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ))}

      {/* Indicateurs DHIS2 */}
      {indicators && indicators.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Indicateurs de surveillance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {indicators.map((indicator, index) => (
              <div key={indicator.id} className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                <h3 className="font-medium text-gray-800 mb-2">{indicator.name}</h3>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-2xl font-bold text-blue-600">{indicator.value}</span>
                    <span className="text-sm text-gray-600 ml-1">%</span>
                  </div>
                  <div className={`text-sm font-medium px-2 py-1 rounded ${
                    indicator.trend === 'up' ? 
                    'bg-green-200 text-green-800' : 
                    'bg-red-200 text-red-800'
                  }`}>
                    {indicator.trend === 'up' ? '↗️' : '↘️'} {indicator.percentage}%
                  </div>
                </div>
                <div className="mt-2">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${Math.min(indicator.value, 100)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Cible: {indicator.target || 95}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Favoris DHIS2 */}
      {favorites && favorites.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Graphiques favoris</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {favorites.map((favorite, index) => (
              <div key={favorite.id} className="h-80">
                <h3 className="text-lg font-medium mb-3">{favorite.name}</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={favorite.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke={colors[index % colors.length]} 
                      strokeWidth={2}
                      name="Valeur"
                    />
                    {favorite.data[0]?.target && (
                      <Line 
                        type="monotone" 
                        dataKey="target" 
                        stroke="#ff9800" 
                        strokeDasharray="5 5"
                        name="Cible"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Synthèse et alertes */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Alertes et recommandations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Alertes */}
          <div>
            <h3 className="text-lg font-medium mb-3 text-red-600">🚨 Alertes</h3>
            <div className="space-y-2">
              {diseases.filter(d => d.newCases > 15).map(disease => (
                <div key={disease.disease} className="bg-red-50 border border-red-200 p-3 rounded">
                  <span className="font-medium text-red-800">
                    {diseaseLabels[disease.disease]}: 
                  </span>
                  <span className="text-red-700 ml-2">
                    {disease.newCases} nouveaux cas (seuil dépassé)
                  </span>
                </div>
              ))}
              {diseases.filter(d => d.newCases <= 15).length === diseases.length && (
                <div className="bg-green-50 border border-green-200 p-3 rounded">
                  <span className="text-green-800">Aucune alerte cette semaine</span>
                </div>
              )}
            </div>
          </div>

          {/* Recommandations */}
          <div>
            <h3 className="text-lg font-medium mb-3 text-blue-600">💡 Recommandations</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                Maintenir la surveillance active dans toutes les formations sanitaires
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                Renforcer les investigations de cas dans les 48h
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                Assurer une couverture vaccinale ≥95% dans tous les districts
              </li>
              <li className="flex items-start">
                <span className="text-blue-500 mr-2">•</span>
                Intensifier la sensibilisation communautaire
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default DataVisualization
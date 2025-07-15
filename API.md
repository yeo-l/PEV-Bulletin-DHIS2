 Documentation API - Module Bulletin PEV DHIS2

Cette documentation décrit les APIs internes et les intégrations avec DHIS2 pour le module Bulletin PEV.

📋 Table des Matières

- [Vue d'ensemble](vue-densemble)
- [Configuration](configuration)
- [Endpoints DataStore](endpoints-datastore)
- [APIs DHIS2 Utilisées](apis-dhis2-utilisées)
- [Services Internes](services-internes)
- [Hooks React](hooks-react)
- [Utilitaires](utilitaires)
- [Gestion des Erreurs](gestion-des-erreurs)

 🔍 Vue d'ensemble

Le module Bulletin PEV utilise plusieurs APIs pour fonctionner :

- DHIS2 Web API: Pour récupérer les données de surveillance
- DataStore API: Pour stocker les configurations et historiques
- Services internes: Pour le traitement et l'export
- Assistant IA: Pour l'aide contextuelle (optionnel)

⚙️ Configuration

Variables d'Environnement

```env
DHIS2_BASE_URL=https://votre-dhis2.org
DHIS2_API_VERSION=38
OPENAI_API_KEY=sk-... (optionnel)
```

Initialisation

```javascript
import DHIS2Service from './services/DHIS2Service'

const dhis2 = new DHIS2Service(
  process.env.DHIS2_BASE_URL,
  process.env.DHIS2_API_VERSION
)
```

🗄️ Endpoints DataStore

Configuration du Bulletin

GET`/api/dataStore/bulletinPEV/config`

Récupère la configuration actuelle du bulletin.

```javascript
const config = await dhis2.getDataStoreValue('bulletinPEV', 'config')
```

Response:
```json
{
  "name": "Bulletin Hebdomadaire PEV",
  "diseases": ["polio", "measles", "yellowFever", "nnt"],
  "period": "weekly",
  "template": "standard",
  "orgUnits": ["ou1", "ou2"],
  "indicators": ["ind1", "ind2"],
  "favorites": ["fav1", "fav2"],
  "autoGenerate": false,
  "createdAt": "2024-07-15T10:00:00Z",
  "updatedAt": "2024-07-15T10:00:00Z"
}
```

PUT`/api/dataStore/bulletinPEV/config`

Met à jour la configuration du bulletin.

```javascript
const newConfig = {
  name: "Nouveau Bulletin",
  diseases: ["polio", "measles"],
  // ... autres paramètres
}

await dhis2.saveDataStoreValue('bulletinPEV', 'config', newConfig)
```

Historique des Bulletins

GET`/api/dataStore/bulletinPEV/history_{id}`

Récupère un bulletin spécifique de l'historique.

```javascript
const bulletin = await dhis2.getDataStoreValue('bulletinPEV', 'history_1234567890')
```

Response:
```json
{
  "id": "1234567890",
  "period": "2024W29",
  "generatedAt": "2024-07-15T14:30:00Z",
  "diseases": [
    {
      "disease": "polio",
      "newCases": 5,
      "totalCases": 50,
      "confirmedCases": 3,
      "suspectedCases": 2,
      "regions": [
        {
          "id": "ou1",
          "name": "Région Nord",
          "cases": 3,
          "incidence": "1.2",
          "population": 250000
        }
      ],
      "trends": [
        {
          "week": "S27",
          "cases": 8,
          "confirmed": 5
        }
      ]
    }
  ],
  "summary": {
    "totalNewCases": 15,
    "alertDiseases": ["measles"],
    "keyFindings": [
      "Augmentation des cas de rougeole dans le Nord",
      "Situation stable pour la polio"
    ]
  },
  "config": { /* configuration utilisée */ }
}
```

🌐 APIs DHIS2 Utilisées

Tracked Entity Instances

Récupération des cas de surveillance.

```javascript
// Exemple pour la polio
const polioData = await dhis2.getTrackedEntityInstances(
  'POLIO_PROGRAM_ID',
  'ou1,ou2',
  '2024-07-08',
  '2024-07-14'
)
```

Endpoint:`/api/trackedEntityInstances`

Paramètres:
- `program`: ID du programme
- `ou`: Unités organisationnelles
- `startDate`: Date de début
- `endDate`: Date de fin
- `fields`: Champs à récupérer

Analytics

Récupération des données agrégées.

```javascript
const analyticsData = await dhis2.getAnalyticsData(
  ['dx:ind1', 'dx:ind2'], // Indicateurs
  ['pe:2024W29'],         // Périodes
  ['ou:ou1', 'ou:ou2']    // Unités organisationnelles
)
```

Endpoint:`/api/analytics`

Indicators

```javascript
const indicators = await dhis2.getIndicators(['ind1', 'ind2'])
```

Endpoint:`/api/indicators`

Visualizations

```javascript
const visualizations = await dhis2.getVisualizations(['viz1', 'viz2'])
```

Endpoint:`/api/visualizations`

Organisation Units

```javascript
const orgUnits = await dhis2.getOrganisationUnits([1, 2, 3])
```

Endpoint:`/api/organisationUnits`

🔧 Services Internes

DHIS2Service

Service principal pour interagir avec l'API DHIS2.

```javascript
class DHIS2Service {
  constructor(baseUrl, apiVersion)
  
  // Méthodes HTTP de base
  async get(endpoint, params)
  async post(endpoint, data)
  async put(endpoint, data)
  async delete(endpoint)
  
  // Méthodes spécifiques PEV
  async getPolioData(orgUnits, startDate, endDate)
  async getMeaslesData(orgUnits, startDate, endDate)
  async getYellowFeverData(orgUnits, startDate, endDate)
  async getTetanusData(orgUnits, startDate, endDate)
  
  // DataStore
  async getDataStoreValue(namespace, key)
  async saveDataStoreValue(namespace, key, value)
}
```

ExportService

Service pour l'export des bulletins.

```javascript
class ExportService {
  async exportToPDF(bulletinData)
  async exportToWord(bulletinData)
  async exportToPowerPoint(bulletinData)
  
  // Méthodes utilitaires
  generateFilename(bulletin, format, extension)
  formatPeriod(period)
  getDiseaseLabel(disease)
}
```

Exemple d'utilisation

```javascript
import ExportService from './services/ExportService'

const exportService = new ExportService()

// Export PDF
await exportService.exportToPDF(bulletinData)

// Export Word
await exportService.exportToWord(bulletinData)

// Export PowerPoint
await exportService.exportToPowerPoint(bulletinData)
```

⚛️ Hooks React

useBulletinConfig

Hook pour gérer la configuration des bulletins.

```javascript
import { useBulletinConfig } from './hooks'

function ConfigComponent() {
  const {
    config,
    loading,
    error,
    saveConfig,
    updateConfig,
    refetch
  } = useBulletinConfig()
  
  const handleSave = async () => {
    const result = await saveConfig(newConfig)
    if (result.success) {
      console.log('Configuration sauvegardée')
    }
  }
  
  return (
    // JSX du composant
  )
}
```

usePEVData

Hook pour récupérer les données de surveillance.

```javascript
import { usePEVData } from './hooks'

function DataComponent() {
  const { data, loading, error, refetch } = usePEVData(
    'polio',           // Maladie
    ['ou1', 'ou2'],    // Unités organisationnelles
    '2024W29'          // Période
  )
  
  if (loading) return <LoadingSpinner />
  if (error) return <ErrorDisplay error={error} />
  
  return (
    <div>
      <h3>Données Polio</h3>
      <p>Nouveaux cas: {data?.newCases}</p>
      {/* Autres données */}
    </div>
  )
}
```

useAIAssistant

Hook pour l'assistant IA.

```javascript
import { useAIAssistant } from './hooks'

function AIComponent() {
  const {
    messages,
    isTyping,
    sendMessage,
    clearMessages
  } = useAIAssistant()
  
  const handleSend = (message) => {
    sendMessage(message)
  }
  
  return (
    // Interface de chat
  )
}
```

🛠️ Utilitaires

Gestion des Dates

```javascript
import { 
  formatPeriod, 
  parsePeriod, 
  getPeriodDates,
  formatPeriodDisplay 
} from './utils/helpers'

// Formater une date en période DHIS2
const period = formatPeriod(new Date(), 'weekly') // "2024W29"

// Parser une période
const date = parsePeriod('2024W29')

// Obtenir les dates de début/fin
const { startDate, endDate } = getPeriodDates('2024W29')

// Formatage pour affichage
const display = formatPeriodDisplay('2024W29') // "Semaine 29, 2024"
```

Gestion des Alertes

```javascript
import { getAlertLevel, getAlertColor } from './utils/helpers'

// Déterminer le niveau d'alerte
const alertLevel = getAlertLevel(25, 'polio') // { value: 'high', ... }

// Obtenir les classes CSS
const colorClass = getAlertColor(alertLevel) // "text-red-600 bg-red-50"
```

Validation

```javascript
import { validateBulletinConfig, validatePeriod } from './utils/helpers'

// Valider une configuration
const validation = validateBulletinConfig(config)
if (!validation.isValid) {
  console.log('Erreurs:', validation.errors)
}

// Valider une période
const isValid = validatePeriod('2024W29') // true
```

❌ Gestion des Erreurs

Types d'Erreurs

```javascript
import { ERROR_MESSAGES } from './utils/constants'

// Messages d'erreur standardisés
const errors = {
  NETWORK: 'Erreur de connexion réseau',
  UNAUTHORIZED: 'Accès non autorisé',
  NOT_FOUND: 'Ressource non trouvée',
  SERVER_ERROR: 'Erreur serveur interne',
  INVALID_DATA: 'Données invalides'
}
```

Gestion dans les Services

```javascript
class DHIS2Service {
  async get(endpoint, params) {
    try {
      const response = await this.client.get(endpoint, { params })
      return response.data
    } catch (error) {
      if (error.response?.status === 401) {
        throw new Error(ERROR_MESSAGES.UNAUTHORIZED)
      }
      if (error.response?.status === 404) {
        throw new Error(ERROR_MESSAGES.NOT_FOUND)
      }
      throw new Error(ERROR_MESSAGES.NETWORK)
    }
  }
}
```

Gestion dans les Composants

```javascript
import { useErrorHandler } from './hooks'

function MyComponent() {
  const { addError } = useErrorHandler()
  
  const handleApiCall = async () => {
    try {
      const data = await dhis2.getData()
      // Traiter les données
    } catch (error) {
      addError(error, 'Récupération des données')
    }
  }
}
```

🔄 Exemples d'Intégration

Workflow Complet

```javascript
// 1. Charger la configuration
const { config } = useBulletinConfig()

// 2. Récupérer les données pour chaque maladie
const polioData = usePEVData('polio', config.orgUnits, selectedPeriod)
const measlesData = usePEVData('measles', config.orgUnits, selectedPeriod)

// 3. Générer le bulletin
const bulletinData = {
  period: selectedPeriod,
  generatedAt: new Date(),
  diseases: [polioData.data, measlesData.data],
  config
}

// 4. Sauvegarder dans l'historique
await dhis2.saveDataStoreValue(
  'bulletinPEV', 
  `history_${Date.now()}`, 
  bulletinData
)

// 5. Exporter si nécessaire
await exportService.exportToPDF(bulletinData)
```

Intégration Assistant IA

```javascript
const { sendMessage } = useAIAssistant()

// Analyser automatiquement les données
const analyzeData = (data) => {
  const totalCases = data.reduce((sum, d) => sum + d.newCases, 0)
  
  if (totalCases > 50) {
    sendMessage("Pic de cas détecté, que recommandez-vous?")
  }
}
```

📊 Métriques et Monitoring

Performance

```javascript
// Mesurer les temps de réponse API
const start = performance.now()
const data = await dhis2.getData()
const duration = performance.now() - start

console.log(`API call took ${duration}ms`)
```

Utilisation

```javascript
// Logger les actions utilisateur
const logAction = (action, details) => {
  console.log(`[${new Date().toISOString()}] ${action}:`, details)
}

// Exemples
logAction('BULLETIN_GENERATED', { period: '2024W29', diseases: ['polio'] })
logAction('EXPORT_PDF', { period: '2024W29', size: '2.3MB' })
```

---

📚 Ressources Additionnelles

- [Documentation DHIS2 Web API](https://docs.dhis2.org/fr/develop/using-the-api/dhis-core-version-master/web-api.html)
- [Guide des Tracker Programs](https://docs.dhis2.org/fr/develop/using-the-api/dhis-core-version-master/tracker.html)
- [DataStore API](https://docs.dhis2.org/fr/develop/using-the-api/dhis-core-version-master/data-store.html)

Pour plus d'informations, consultez le [README.md](./README.md) et le [Guide d'Installation](./INSTALLATION.md).
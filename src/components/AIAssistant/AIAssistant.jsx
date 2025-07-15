import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@dhis2/ui'
import { Send, Bot, User, Loader } from 'lucide-react'

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Bonjour! Je suis votre assistant IA pour les bulletins PEV. Je peux vous aider avec l\'analyse des données, la configuration des bulletins, et répondre à vos questions sur la surveillance épidémiologique.',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = input
    setInput('')
    setIsLoading(true)

    try {
      const response = await processAIQuery(currentInput)
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response,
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
      setIsLoading(false)
    }
  }

  const processAIQuery = async (query) => {
    const lowerQuery = query.toLowerCase()
    
    // Analyse contextuelle des questions PEV
    if (lowerQuery.includes('polio') || lowerQuery.includes('pfa')) {
      return analyzePolioQuery(query)
    }
    
    if (lowerQuery.includes('rougeole') || lowerQuery.includes('measles')) {
      return analyzeMeaslesQuery(query)
    }
    
    if (lowerQuery.includes('fièvre jaune') || lowerQuery.includes('yellow fever')) {
      return analyzeYellowFeverQuery(query)
    }
    
    if (lowerQuery.includes('tétanos') || lowerQuery.includes('tnn')) {
      return analyzeTetanusQuery(query)
    }
    
    if (lowerQuery.includes('bulletin') || lowerQuery.includes('rapport')) {
      return analyzeBulletinQuery(query)
    }
    
    if (lowerQuery.includes('export') || lowerQuery.includes('télécharg')) {
      return analyzeExportQuery(query)
    }
    
    if (lowerQuery.includes('indicateur') || lowerQuery.includes('couverture')) {
      return analyzeIndicatorQuery(query)
    }
    
    if (lowerQuery.includes('tendance') || lowerQuery.includes('évolution')) {
      return analyzeTrendQuery(query)
    }

    if (lowerQuery.includes('alerte') || lowerQuery.includes('épidémie')) {
      return analyzeAlertQuery(query)
    }

    // Réponse générale avec suggestions
    return `J'ai analysé votre question: "${query}". 

Je peux vous aider avec:
• **Analyse des données PEV** - Tendances, couvertures, alertes
• **Configuration des bulletins** - Paramètres, indicateurs, modèles
• **Interprétation des résultats** - Seuils, recommandations
• **Export et diffusion** - Formats, planification

Pouvez-vous préciser votre besoin?`
  }

  const analyzePolioQuery = (query) => {
    return `**Analyse Poliomyélite/PFA:**

La surveillance de la paralysie flasque aiguë (PFA) est cruciale pour l'éradication. 

**Indicateurs clés à surveiller:**
• Taux de notification PFA (≥1/100 000 enfants <15 ans)
• Pourcentage de cas avec 2 échantillons de selles
• Délai entre paralysie et notification (<24h)

**Points d'attention:**
• Surveillance des contacts et de l'environnement
• Couverture vaccinale OPV ≥95%
• Investigation dans les 48h

Souhaitez-vous que j'analyse les données actuelles?`
  }

  const analyzeMeaslesQuery = (query) => {
    return `**Analyse Rougeole:**

**Surveillance épidémiologique:**
• Cas suspects: fièvre + éruption + un critère (toux/coryza/conjonctivite)
• Confirmation biologique nécessaire
• Investigation dans les 24h

**Seuils d'alerte:**
• ≥1 cas confirmé = début d'épidémie
• Couverture vaccinale <95% = risque élevé

**Actions recommandées:**
• Vaccination de riposte dans les 72h
• Enquête épidémiologique
• Recherche active de cas

Voulez-vous voir l'analyse des flambées récentes?`
  }

  const analyzeYellowFeverQuery = (query) => {
    return `**Surveillance Fièvre Jaune:**

**Cas suspect:** Fièvre + ictère dans les 14 jours d'apparition

**Stratégie de surveillance:**
• Surveillance active dans zones endémiques
• Investigation immédiate (≤48h)
• Confirmation par laboratoire (IgM, RT-PCR)

**Mesures de contrôle:**
• Vaccination préventive (zones à risque)
• Lutte anti-vectorielle (Aedes aegypti)
• Communication des risques

**Zones prioritaires:** Régions tropicales avec vecteurs

Souhaitez-vous l'analyse des zones à risque actuelles?`
  }

  const analyzeTetanusQuery = (query) => {
    return `**Surveillance Tétanos Néonatal (TNN):**

**Définition de cas:** Nouveau-né capable de téter normalement pendant les 2 premiers jours, puis incapable de téter entre J3-J28

**Indicateurs d'élimination:**
• <1 cas/1000 naissances vivantes dans tous les districts
• Couverture VAT2+ ≥80% chez femmes enceintes

**Facteurs de risque:**
• Accouchement non assisté
• Instruments non stérilisés
• Soins du cordon inadéquats

**Prévention:** Vaccination antitétanique + accouchement propre

Voulez-vous l'analyse des districts à risque?`
  }

  const analyzeBulletinQuery = (query) => {
    return `**Configuration des Bulletins:**

**Éléments essentiels:**
• Données épidémiologiques par maladie
• Indicateurs de performance
• Analyses géographiques et temporelles
• Recommandations d'action

**Fréquences recommandées:**
• Hebdomadaire: surveillance active
• Mensuel: analyse de tendances
• Trimestriel: évaluation des performances

**Formats d'export:**
• PDF: diffusion large
• Word: édition collaborative
• PowerPoint: présentations

Voulez-vous configurer un nouveau modèle?`
  }

  const analyzeExportQuery = (query) => {
    return `**Options d'Export:**

**PDF:**
• Format standard pour diffusion
• Mise en page optimisée
• Graphiques vectoriels

**Word:**
• Document éditable
• Collaboration facilitée
• Commentaires possibles

**PowerPoint:**
• Présentation par maladie
• Graphiques interactifs
• Slides prêtes pour réunions

**Automatisation:** Planification des exports selon la fréquence définie

Quel format préférez-vous pour votre usage?`
  }

  const analyzeIndicatorQuery = (query) => {
    return `**Indicateurs PEV Prioritaires:**

**Couverture vaccinale:**
• BCG, DTC3, Polio3, Rougeole ≥95%
• Analyse par district et formations sanitaires

**Surveillance:**
• Taux de notification par maladie
• Complétude des investigations
• Délais de notification

**Qualité des données:**
• Complétude des rapports
• Cohérence des données
• Validation par niveaux

Souhaitez-vous l'analyse détaillée d'un indicateur?`
  }

  const analyzeTrendQuery = (query) => {
    return `**Analyse des Tendances:**

**Patterns temporels:**
• Saisonnalité des maladies
• Évolution sur 12 derniers mois
• Comparaison inter-annuelle

**Analyses géographiques:**
• Cartographie des cas
• Clusters spatiaux
• Zones à haut risque

**Prédictions:**
• Modèles de projection
• Alertes précoces
• Planification des ressources

Quelle période voulez-vous analyser?`
  }

  const analyzeAlertQuery = (query) => {
    return `**Système d'Alerte:**

**Seuils épidémiques:**
• Polio: 1 cas de PPA avec virus sauvage
• Rougeole: 1 cas confirmé
• Fièvre jaune: 1 cas suspect
• TNN: >1 cas/1000 naissances

**Procédures d'alerte:**
• Notification immédiate (≤24h)
• Investigation rapide
• Mesures de riposte

**Communication:**
• Alertes automatiques
• Rapports d'urgence
• Coordination multi-niveaux

Voulez-vous configurer les alertes automatiques?`
  }

  const predefinedQueries = [
    "Analyser tendances polio cette semaine",
    "Configurer nouveau bulletin mensuel", 
    "Seuils d'alerte rougeole",
    "Export automatique PDF",
    "Couverture vaccinale par district",
    "Investigation cas fièvre jaune"
  ]

  const handlePredefinedQuery = (query) => {
    setInput(query)
  }

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="flex items-center gap-2">
          <Bot size={20} />
          <h3 className="font-semibold">Assistant IA PEV</h3>
        </div>
        <p className="text-xs text-blue-100 mt-1">
          Surveillance épidémiologique intelligente
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.type === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div className={`flex gap-2 max-w-xs ${
              message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.type === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {message.type === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-lg ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                <div className="text-sm whitespace-pre-line">{message.content}</div>
                <div className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString('fr-FR', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
              <Loader size={16} className="text-gray-600 animate-spin" />
            </div>
            <div className="bg-gray-100 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Assistant en train d'analyser...</div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t bg-gray-50">
        <div className="mb-3">
          <p className="text-xs text-gray-500 mb-2">Suggestions rapides:</p>
          <div className="grid grid-cols-1 gap-1">
            {predefinedQueries.map((query, index) => (
              <button
                key={index}
                onClick={() => handlePredefinedQuery(query)}
                className="text-xs bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 px-2 py-1 rounded text-left transition-colors"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Posez votre question sur le PEV..."
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={isLoading}
          />
          <Button
            primary
            small
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            icon={<Send size={14} />}
          />
        </div>
      </div>
    </div>
  )
}

export default AIAssistant
// Constants pour le module Bulletin PEV

// Configuration des maladies PEV
export const DISEASES = {
  POLIO: {
    id: 'polio',
    name: 'Poliomyélite',
    shortName: 'Polio',
    description: 'Surveillance de la Paralysie Flasque Aiguë (PFA)',
    programId: 'POLIO_PROGRAM_ID', // À remplacer par l'ID réel
    color: '#1976d2',
    alertThreshold: 1,
    seuils: {
      notification: 1, // cas PFA
      investigation: 24, // heures
      echantillons: 2 // échantillons de selles requis
    }
  },
  MEASLES: {
    id: 'measles',
    name: 'Rougeole',
    shortName: 'Rougeole',
    description: 'Surveillance des cas suspects et confirmés',
    programId: 'MEASLES_PROGRAM_ID', // À remplacer par l'ID réel
    color: '#f44336',
    alertThreshold: 1,
    seuils: {
      notification: 1, // cas confirmé
      investigation: 24, // heures
      couverture: 95 // pourcentage couverture vaccinale
    }
  },
  YELLOW_FEVER: {
    id: 'yellowFever',
    name: 'Fièvre Jaune',
    shortName: 'F. Jaune',
    description: 'Surveillance active et passive',
    programId: 'YELLOW_FEVER_PROGRAM_ID', // À remplacer par l'ID réel
    color: '#ff9800',
    alertThreshold: 1,
    seuils: {
      notification: 1, // cas suspect
      investigation: 48, // heures
      vaccination: 80 // pourcentage couverture préventive
    }
  },
  TETANUS: {
    id: 'nnt',
    name: 'Tétanos Néonatal',
    shortName: 'TNN',
    description: 'Surveillance du tétanos néonatal et maternel',
    programId: 'TETANUS_PROGRAM_ID', // À remplacer par l'ID réel
    color: '#9c27b0',
    alertThreshold: 1,
    seuils: {
      elimination: 1, // cas pour 1000 naissances
      vat2: 80, // pourcentage VAT2+ femmes enceintes
      accouchement: 90 // pourcentage accouchements assistés
    }
  }
}

// Types de périodes supportées
export const PERIOD_TYPES = {
  WEEKLY: {
    value: 'weekly',
    label: 'Hebdomadaire',
    format: 'YYYY[W]WW',
    description: 'Bulletin généré chaque semaine'
  },
  MONTHLY: {
    value: 'monthly',
    label: 'Mensuel',
    format: 'YYYY[M]MM',
    description: 'Bulletin généré chaque mois'
  },
  QUARTERLY: {
    value: 'quarterly',
    label: 'Trimestriel',
    format: 'YYYY[Q]Q',
    description: 'Bulletin généré chaque trimestre'
  }
}

// Modèles de bulletins
export const BULLETIN_TEMPLATES = {
  STANDARD: {
    value: 'standard',
    label: 'Standard',
    description: 'Modèle standard pour usage interne',
    sections: ['summary', 'diseases', 'indicators', 'recommendations']
  },
  MINISTRY: {
    value: 'ministry',
    label: 'Ministère de la Santé',
    description: 'Format officiel pour le ministère',
    sections: ['executive_summary', 'diseases', 'performance', 'actions']
  },
  PARTNERS: {
    value: 'partners',
    label: 'Partenaires Techniques',
    description: 'Format pour partenaires et bailleurs',
    sections: ['overview', 'diseases', 'trends', 'challenges']
  },
  PUBLIC: {
    value: 'public',
    label: 'Communication Publique',
    description: 'Format simplifié pour le grand public',
    sections: ['key_messages', 'prevention', 'contact']
  }
}

// Niveaux d'alerte
export const ALERT_LEVELS = {
  LOW: {
    value: 'low',
    label: 'Normal',
    color: 'green',
    threshold: 0,
    description: 'Situation sous contrôle'
  },
  MEDIUM: {
    value: 'medium',
    label: 'Surveillance',
    color: 'orange',
    threshold: 10,
    description: 'Surveillance renforcée recommandée'
  },
  HIGH: {
    value: 'high',
    label: 'Alerte',
    color: 'red',
    threshold: 20,
    description: 'Action immédiate requise'
  }
}

// États des cas
export const CASE_STATUS = {
  SUSPECTED: {
    value: 'suspected',
    label: 'Suspect',
    color: '#ff9800'
  },
  PROBABLE: {
    value: 'probable',
    label: 'Probable',
    color: '#f57c00'
  },
  CONFIRMED: {
    value: 'confirmed',
    label: 'Confirmé',
    color: '#f44336'
  },
  DISCARDED: {
    value: 'discarded',
    label: 'Écarté',
    color: '#4caf50'
  }
}

// Types de visualisations
export const CHART_TYPES = {
  LINE: {
    value: 'line',
    label: 'Courbe',
    component: 'LineChart'
  },
  BAR: {
    value: 'bar',
    label: 'Barres',
    component: 'BarChart'
  },
  AREA: {
    value: 'area',
    label: 'Aires',
    component: 'AreaChart'
  },
  PIE: {
    value: 'pie',
    label: 'Secteurs',
    component: 'PieChart'
  },
  MAP: {
    value: 'map',
    label: 'Carte',
    component: 'MapChart'
  }
}

// Formats d'export
export const EXPORT_FORMATS = {
  PDF: {
    value: 'pdf',
    label: 'PDF',
    icon: 'FileText',
    mimeType: 'application/pdf',
    extension: '.pdf'
  },
  WORD: {
    value: 'word',
    label: 'Word',
    icon: 'FileText',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: '.docx'
  },
  POWERPOINT: {
    value: 'powerpoint',
    label: 'PowerPoint',
    icon: 'Presentation',
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extension: '.pptx'
  }
}

// Rôles utilisateur et permissions
export const USER_ROLES = {
  ADMIN: {
    value: 'admin',
    label: 'Administrateur PEV',
    permissions: ['config', 'generate', 'view', 'delete', 'manage_users']
  },
  MANAGER: {
    value: 'manager',
    label: 'Gestionnaire',
    permissions: ['generate', 'view', 'export']
  },
  VIEWER: {
    value: 'viewer',
    label: 'Consultation',
    permissions: ['view']
  }
}

// Autorités DHIS2
export const DHIS2_AUTHORITIES = {
  MODULE_ACCESS: 'M_dhis-web-bulletin-pev',
  BULLETIN_CONFIG: 'F_BULLETIN_CONFIG',
  BULLETIN_GENERATE: 'F_BULLETIN_GENERATE',
  BULLETIN_VIEW: 'F_BULLETIN_VIEW',
  BULLETIN_DELETE: 'F_BULLETIN_DELETE'
}

// Groupes d'âge standards
export const AGE_GROUPS = {
  INFANT: { min: 0, max: 11, label: '0-11 mois', months: true },
  CHILD_1_4: { min: 1, max: 4, label: '1-4 ans', months: false },
  CHILD_5_14: { min: 5, max: 14, label: '5-14 ans', months: false },
  ADULT_15_49: { min: 15, max: 49, label: '15-49 ans', months: false },
  ADULT_50_PLUS: { min: 50, max: 120, label: '50+ ans', months: false }
}

// Messages d'assistant IA prédéfinis
export const AI_PROMPTS = {
  WELCOME: 'Bonjour! Je suis votre assistant IA pour les bulletins PEV. Comment puis-je vous aider?',
  POLIO_ANALYSIS: 'Je peux analyser les données de surveillance PFA. Quelle période vous intéresse?',
  MEASLES_TRENDS: 'Voulez-vous voir les tendances de rougeole par région ou par groupe d\'âge?',
  YELLOW_FEVER_RISK: 'Je peux évaluer les zones à risque pour la fièvre jaune. Souhaitez-vous une analyse?',
  TETANUS_PREVENTION: 'Pour le tétanos néonatal, analysons la couverture VAT. Quelle région?',
  BULLETIN_CONFIG: 'Je peux vous aider à configurer votre bulletin. Quel format préférez-vous?',
  EXPORT_HELP: 'Pour l\'export, PDF convient pour diffusion, Word pour édition, PowerPoint pour présentations.',
  DATA_INTERPRETATION: 'Ces données montrent...'
}

// Configuration des couleurs pour les graphiques
export const CHART_COLORS = {
  PRIMARY: ['#1976d2', '#4caf50', '#ff9800', '#f44336', '#9c27b0'],
  DISEASES: {
    polio: '#1976d2',
    measles: '#f44336',
    yellowFever: '#ff9800',
    nnt: '#9c27b0'
  },
  STATUS: {
    confirmed: '#f44336',
    suspected: '#ff9800',
    probable: '#f57c00',
    discarded: '#4caf50'
  },
  ALERTS: {
    low: '#4caf50',
    medium: '#ff9800',
    high: '#f44336'
  }
}

// URLs et endpoints
export const API_ENDPOINTS = {
  DHIS2: {
    BASE: '/api',
    TRACKED_ENTITIES: '/trackedEntityInstances',
    EVENTS: '/events',
    INDICATORS: '/indicators',
    VISUALIZATIONS: '/visualizations',
    ORG_UNITS: '/organisationUnits',
    PROGRAMS: '/programs',
    DATA_STORE: '/dataStore',
    ANALYTICS: '/analytics'
  },
  EXTERNAL: {
    OPENAI: 'https://api.openai.com/v1',
    MAPS: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  }
}

// Configuration par défaut
export const DEFAULT_CONFIG = {
  bulletin: {
    name: 'Bulletin Hebdomadaire PEV',
    period: 'weekly',
    template: 'standard',
    diseases: ['polio', 'measles'],
    autoGenerate: false
  },
  ui: {
    theme: 'light',
    language: 'fr',
    pageSize: 20,
    refreshInterval: 300000 // 5 minutes
  },
  export: {
    defaultFormat: 'pdf',
    includeCharts: true,
    includeMaps: true,
    watermark: true
  }
}

// Messages d'erreur
export const ERROR_MESSAGES = {
  NETWORK: 'Erreur de connexion réseau',
  UNAUTHORIZED: 'Accès non autorisé',
  NOT_FOUND: 'Ressource non trouvée',
  SERVER_ERROR: 'Erreur serveur interne',
  INVALID_DATA: 'Données invalides',
  EXPORT_FAILED: 'Échec de l\'export',
  CONFIG_MISSING: 'Configuration manquante',
  DHIS2_ERROR: 'Erreur DHIS2'
}

// Messages de succès
export const SUCCESS_MESSAGES = {
  SAVED: 'Configuration sauvegardée avec succès',
  GENERATED: 'Bulletin généré avec succès',
  EXPORTED: 'Export terminé avec succès',
  DELETED: 'Suppression effectuée',
  UPDATED: 'Mise à jour réussie'
}

// Validation des données
export const VALIDATION_RULES = {
  BULLETIN_NAME: {
    required: true,
    minLength: 3,
    maxLength: 100
  },
  PERIOD: {
    required: true,
    format: /^\d{4}W\d{1,2}$|^\d{4}M\d{1,2}$|^\d{4}Q\d$/
  },
  DISEASES: {
    required: true,
    minItems: 1
  }
}

// Configuration de l'assistant IA
export const AI_CONFIG = {
  model: 'gpt-3.5-turbo',
  maxTokens: 500,
  temperature: 0.7,
  systemPrompt: `Tu es un assistant expert en surveillance épidémiologique du Programme Élargi de Vaccination (PEV). 
  Tu aides les utilisateurs à analyser les données, configurer les bulletins et interpréter les indicateurs de surveillance.
  Réponds en français, de manière concise et professionnelle.`
}

// Métadonnées de l'application
export const APP_METADATA = {
  name: 'Bulletin PEV',
  version: '1.0.0',
  description: 'Module de gestion des bulletins PEV pour DHIS2',
  author: 'Équipe PEV',
  license: 'MIT',
  repository: 'https://github.com/org/pev-bulletin-dhis2',
  minDHIS2Version: '2.38',
  supportedLanguages: ['fr', 'en', 'es', 'pt']
}

export default {
  DISEASES,
  PERIOD_TYPES,
  BULLETIN_TEMPLATES,
  ALERT_LEVELS,
  CASE_STATUS,
  CHART_TYPES,
  EXPORT_FORMATS,
  USER_ROLES,
  DHIS2_AUTHORITIES,
  AGE_GROUPS,
  AI_PROMPTS,
  CHART_COLORS,
  API_ENDPOINTS,
  DEFAULT_CONFIG,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION_RULES,
  AI_CONFIG,
  APP_METADATA
}
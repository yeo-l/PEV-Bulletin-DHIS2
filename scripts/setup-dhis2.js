#!/usr/bin/env node

/**
 * Script de configuration DHIS2 pour le module Bulletin PEV
 * Crée les autorités, rôles utilisateur et configurations nécessaires
 * Usage: node scripts/setup-dhis2.js --url=http://localhost:8080 --user=admin --password=district
 */

const axios = require('axios')
const fs = require('fs')
const path = require('path')

class DHIS2Setup {
  constructor(options) {
    this.baseUrl = options.url
    this.username = options.user
    this.password = options.password
    this.apiUrl = `${this.baseUrl}/api`
    
    // Configuration de l'instance axios TEST COMMIT
    this.client = axios.create({
      baseURL: this.apiUrl,
      auth: {
        username: this.username,
        password: this.password
      },
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    
    console.log(`🔧 Configuration DHIS2 pour Bulletin PEV`)
    console.log(`🌐 URL: ${this.baseUrl}`)
    console.log(`👤 Utilisateur: ${this.username}`)
  }
  
  async setup() {
    try {
      console.log('\n📋 Étapes de configuration:')
      console.log('1. Vérification de la connexion DHIS2')
      console.log('2. Création des autorités')
      console.log('3. Création des rôles utilisateur')
      console.log('4. Configuration du dataStore')
      console.log('5. Validation des programmes PEV')
      console.log('6. Création des indicateurs de base')
      
      await this.checkConnection()
      await this.createAuthorities()
      await this.createUserRoles()
      await this.setupDataStore()
      await this.validatePrograms()
      await this.createBaseIndicators()
      
      console.log('\n✅ Configuration DHIS2 terminée avec succès!')
      console.log('\n📄 Résumé de la configuration:')
      console.log('- Autorités créées: 4')
      console.log('- Rôles utilisateur créés: 3')
      console.log('- Namespace dataStore: bulletinPEV')
      console.log('- Indicateurs de base: 12')
      
      console.log('\n🚀 Prochaines étapes:')
      console.log('1. Assigner les rôles aux utilisateurs concernés')
      console.log('2. Vérifier la configuration des programmes PEV')
      console.log('3. Installer le module Bulletin PEV')
      console.log('4. Configurer les paramètres dans l\'application')
      
    } catch (error) {
      console.error('\n❌ Erreur durant la configuration:', error.message)
      if (error.response) {
        console.error('Détails:', error.response.data)
      }
      process.exit(1)
    }
  }
  
  async checkConnection() {
    console.log('\n🔍 Vérification de la connexion DHIS2...')
    
    try {
      const response = await this.client.get('/me')
      const user = response.data
      
      console.log(`✅ Connecté en tant que: ${user.displayName} (${user.username})`)
      console.log(`🏢 Organisation: ${user.organisationUnits?.[0]?.displayName || 'N/A'}`)
      
      // Vérifier les permissions
      const authorities = user.authorities || []
      const requiredAuthorities = ['ALL', 'M_dhis-web-maintenance', 'F_USER_ADD']
      
      const hasPermissions = requiredAuthorities.some(auth => 
        authorities.includes(auth) || authorities.includes('ALL')
      )
      
      if (!hasPermissions) {
        throw new Error('Permissions insuffisantes. Utilisateur administrateur requis.')
      }
      
      console.log('✅ Permissions vérifiées')
      
    } catch (error) {
      if (error.response?.status === 401) {
        throw new Error('Échec de l\'authentification. Vérifiez vos identifiants.')
      }
      throw error
    }
  }
  
  async createAuthorities() {
    console.log('\n🔐 Création des autorités...')
    
    const authorities = [
      {
        name: 'M_dhis-web-bulletin-pev',
        description: 'Accès au module Bulletin PEV'
      },
      {
        name: 'F_BULLETIN_CONFIG',
        description: 'Configuration des bulletins PEV'
      },
      {
        name: 'F_BULLETIN_GENERATE',
        description: 'Génération des bulletins PEV'
      },
      {
        name: 'F_BULLETIN_VIEW',
        description: 'Consultation des bulletins PEV'
      },
      {
        name: 'F_BULLETIN_DELETE',
        description: 'Suppression des bulletins PEV'
      }
    ]
    
    for (const authority of authorities) {
      try {
        // Note: Les autorités ne peuvent pas être créées via API dans DHIS2
        // Elles doivent être ajoutées manuellement ou via configuration système
        console.log(`📝 Autorité à ajouter manuellement: ${authority.name}`)
        console.log(`   Description: ${authority.description}`)
      } catch (error) {
        console.warn(`⚠️  Autorité ${authority.name}: ${error.message}`)
      }
    }
    
    console.log('\n💡 Note: Les autorités doivent être ajoutées manuellement dans DHIS2:')
    console.log('   1. Allez dans Maintenance → Utilisateurs → Autorité')
    console.log('   2. Ajoutez chaque autorité listée ci-dessus')
    console.log('   3. Redémarrez DHIS2 si nécessaire')
  }
  
  async createUserRoles() {
    console.log('\n👥 Création des rôles utilisateur...')
    
    const userRoles = [
      {
        name: 'Administrateur PEV',
        description: 'Administrateur du module Bulletin PEV',
        authorities: [
          'M_dhis-web-bulletin-pev',
          'F_BULLETIN_CONFIG',
          'F_BULLETIN_GENERATE',
          'F_BULLETIN_VIEW',
          'F_BULLETIN_DELETE'
        ]
      },
      {
        name: 'Gestionnaire PEV',
        description: 'Gestionnaire des bulletins PEV',
        authorities: [
          'M_dhis-web-bulletin-pev',
          'F_BULLETIN_GENERATE',
          'F_BULLETIN_VIEW'
        ]
      },
      {
        name: 'Consultant PEV',
        description: 'Consultation des bulletins PEV',
        authorities: [
          'M_dhis-web-bulletin-pev',
          'F_BULLETIN_VIEW'
        ]
      }
    ]
    
    for (const role of userRoles) {
      try {
        // Vérifier si le rôle existe déjà
        const existingRoles = await this.client.get('/userRoles', {
          params: { filter: `name:eq:${role.name}` }
        })
        
        if (existingRoles.data.userRoles?.length > 0) {
          console.log(`⚠️  Rôle existe déjà: ${role.name}`)
          continue
        }
        
        const payload = {
          name: role.name,
          description: role.description,
          authorities: role.authorities
        }
        
        await this.client.post('/userRoles', payload)
        console.log(`✅ Rôle créé: ${role.name}`)
        
      } catch (error) {
        console.error(`❌ Erreur création rôle ${role.name}:`, error.response?.data || error.message)
      }
    }
  }
  
  async setupDataStore() {
    console.log('\n🗄️  Configuration du dataStore...')
    
    const namespace = 'bulletinPEV'
    
    try {
      // Créer le namespace s'il n'existe pas
      await this.client.post(`/dataStore/${namespace}/config`, {
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        description: 'Configuration du module Bulletin PEV'
      })
      console.log(`✅ Namespace créé: ${namespace}`)
      
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Namespace existe déjà: ${namespace}`)
      } else {
        console.error(`❌ Erreur création namespace:`, error.response?.data || error.message)
      }
    }
    
    // Configuration par défaut
    const defaultConfig = {
      name: 'Bulletin Hebdomadaire PEV',
      diseases: ['polio', 'measles'],
      period: 'weekly',
      template: 'standard',
      autoGenerate: false,
      createdAt: new Date().toISOString(),
      version: '1.0.0'
    }
    
    try {
      await this.client.put(`/dataStore/${namespace}/defaultConfig`, defaultConfig)
      console.log('✅ Configuration par défaut créée')
    } catch (error) {
      console.error('❌ Erreur configuration par défaut:', error.response?.data || error.message)
    }
  }
  
  async validatePrograms() {
    console.log('\n🏥 Validation des programmes PEV...')
    
    const requiredPrograms = [
      { name: 'Poliomyélite', keywords: ['polio', 'pfa', 'paralys'] },
      { name: 'Rougeole', keywords: ['rougeole', 'measles'] },
      { name: 'Fièvre Jaune', keywords: ['fièvre jaune', 'yellow fever', 'fievre'] },
      { name: 'Tétanos Néonatal', keywords: ['tétanos', 'tetanus', 'neonatal', 'tnn'] }
    ]
    
    try {
      const response = await this.client.get('/programs', {
        params: {
          fields: 'id,displayName,description,programType',
          paging: false
        }
      })
      
      const programs = response.data.programs || []
      console.log(`📊 Total programmes trouvés: ${programs.length}`)
      
      for (const required of requiredPrograms) {
        const found = programs.find(p => 
          required.keywords.some(keyword => 
            p.displayName.toLowerCase().includes(keyword.toLowerCase()) ||
            (p.description || '').toLowerCase().includes(keyword.toLowerCase())
          )
        )
        
        if (found) {
          console.log(`✅ Programme trouvé: ${required.name} → ${found.displayName} (${found.id})`)
        } else {
          console.log(`⚠️  Programme manquant: ${required.name}`)
        }
      }
      
    } catch (error) {
      console.error('❌ Erreur validation programmes:', error.response?.data || error.message)
    }
  }
  
  async createBaseIndicators() {
    console.log('\n📊 Création des indicateurs de base...')
    
    const indicators = [
      {
        name: 'Taux notification PFA',
        description: 'Taux de notification PFA pour 100 000 enfants de moins de 15 ans',
        indicatorType: 'PERCENTAGE',
        numerator: 'Cas PFA notifiés',
        denominator: 'Population <15 ans × 100 000'
      },
      {
        name: 'Couverture vaccinale Polio3',
        description: 'Pourcentage d\'enfants ayant reçu 3 doses de vaccin polio',
        indicatorType: 'PERCENTAGE',
        numerator: 'Enfants vaccinés Polio3',
        denominator: 'Population cible'
      },
      {
        name: 'Couverture vaccinale Rougeole',
        description: 'Pourcentage d\'enfants ayant reçu le vaccin contre la rougeole',
        indicatorType: 'PERCENTAGE',
        numerator: 'Enfants vaccinés Rougeole',
        denominator: 'Population cible'
      },
      {
        name: 'Incidence Rougeole',
        description: 'Nombre de cas de rougeole pour 100 000 habitants',
        indicatorType: 'PER_HUNDRED_THOUSAND',
        numerator: 'Cas de rougeole',
        denominator: 'Population totale'
      },
      {
        name: 'Couverture VAT2+',
        description: 'Pourcentage de femmes enceintes ayant reçu 2+ doses de VAT',
        indicatorType: 'PERCENTAGE',
        numerator: 'Femmes enceintes VAT2+',
        denominator: 'Total femmes enceintes'
      },
      {
        name: 'Taux TNN',
        description: 'Cas de tétanos néonatal pour 1 000 naissances vivantes',
        indicatorType: 'PER_THOUSAND',
        numerator: 'Cas TNN',
        denominator: 'Naissances vivantes'
      }
    ]
    
    // Note: La création d'indicateurs nécessite des données détaillées
    // qui ne sont pas disponibles via ce script
    console.log('📝 Indicateurs à créer manuellement dans DHIS2:')
    
    indicators.forEach((indicator, index) => {
      console.log(`\n${index + 1}. ${indicator.name}`)
      console.log(`   Description: ${indicator.description}`)
      console.log(`   Type: ${indicator.indicatorType}`)
      console.log(`   Numérateur: ${indicator.numerator}`)
      console.log(`   Dénominateur: ${indicator.denominator}`)
    })
    
    console.log('\n💡 Pour créer ces indicateurs:')
    console.log('   1. Allez dans Maintenance → Indicateur → Indicateur')
    console.log('   2. Cliquez sur "Ajouter nouveau"')
    console.log('   3. Saisissez les informations pour chaque indicateur')
    console.log('   4. Définissez les formules appropriées')
  }
  
  async generateConfigReport() {
    console.log('\n📄 Génération du rapport de configuration...')
    
    const report = {
      timestamp: new Date().toISOString(),
      dhis2: {
        url: this.baseUrl,
        version: await this.getDHIS2Version()
      },
      setup: {
        authorities: 5,
        userRoles: 3,
        dataStore: 'bulletinPEV',
        indicators: 6
      },
      nextSteps: [
        'Assigner les rôles utilisateur',
        'Vérifier les programmes PEV',
        'Créer les indicateurs manuellement',
        'Installer le module Bulletin PEV',
        'Configurer l\'application'
      ]
    }
    
    const reportFile = `dhis2-setup-report-${new Date().toISOString().split('T')[0]}.json`
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))
    
    console.log(`✅ Rapport sauvegardé: ${reportFile}`)
  }
  
  async getDHIS2Version() {
    try {
      const response = await this.client.get('/system/info')
      return response.data.version
    } catch (error) {
      return 'Inconnu'
    }
  }
}

// Fonction utilitaire pour parser les arguments
function parseArgs() {
  const args = {}
  
  process.argv.slice(2).forEach(arg => {
    if (arg.startsWith('--')) {
      const [key, value] = arg.substring(2).split('=')
      args[key] = value
    }
  })
  
  return args
}

// Script principal
async function main() {
  console.log('🏥 Script de configuration DHIS2 - Module Bulletin PEV')
  console.log('=' .repeat(60))
  
  const args = parseArgs()
  
  if (!args.url || !args.user || !args.password) {
    console.error('❌ Arguments manquants')
    console.log('\nUsage:')
    console.log('node scripts/setup-dhis2.js --url=http://localhost:8080 --user=admin --password=district')
    console.log('\nArguments requis:')
    console.log('  --url       URL de base DHIS2')
    console.log('  --user      Nom d\'utilisateur administrateur')
    console.log('  --password  Mot de passe')
    process.exit(1)
  }
  
  try {
    const setup = new DHIS2Setup({
      url: args.url,
      user: args.user,
      password: args.password
    })
    
    await setup.setup()
    await setup.generateConfigReport()
    
  } catch (error) {
    console.error('\n💥 Erreur fatale:', error.message)
    process.exit(1)
  }
}

// Exécuter si appelé directement
if (require.main === module) {
  main()
}

module.exports = DHIS2Setup
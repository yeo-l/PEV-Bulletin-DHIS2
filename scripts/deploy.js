#!/usr/bin/env node

/**
 * Script de déploiement pour le module Bulletin PEV DHIS2
 * Usage: node scripts/deploy.js [environment]
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')
const archiver = require('archiver')

// Configuration des environnements
const environments = {
  development: {
    name: 'Développement',
    dhis2Url: process.env.DEV_DHIS2_URL || 'http://localhost:8282',
    buildMode: 'development'
  },
  staging: {
    name: 'Test/Staging',
    dhis2Url: process.env.STAGING_DHIS2_URL || '',
    buildMode: 'production'
  },
  production: {
    name: 'Production',
    dhis2Url: process.env.PROD_DHIS2_URL || '',
    buildMode: 'production'
  }
}

class BulletinPEVDeployer {
  constructor(environment = 'development') {
    this.env = environment
    this.config = environments[environment]
    this.timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    this.version = this.getVersion()
    
    if (!this.config) {
      throw new Error(`Environnement invalide: ${environment}. Utilisez: ${Object.keys(environments).join(', ')}`)
    }
    
    console.log(`🚀 Déploiement Bulletin PEV - Environnement: ${this.config.name}`)
    console.log(`📦 Version: ${this.version}`)
    console.log(`🕒 Timestamp: ${this.timestamp}`)
  }
  
  getVersion() {
    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'))
      return packageJson.version
    } catch (error) {
      console.warn('⚠️  Impossible de lire la version depuis package.json')
      return '1.0.0'
    }
  }
  
  async deploy() {
    try {
      console.log('\n📋 Étapes du déploiement:')
      console.log('1. Vérification des prérequis')
      console.log('2. Nettoyage des fichiers précédents')
      console.log('3. Build de l\'application')
      console.log('4. Validation des assets')
      console.log('5. Création du package')
      console.log('6. Génération des métadonnées')
      // GGDGDC
      
      await this.checkPrerequisites()
      await this.cleanup()
      await this.build()
      await this.validate()
      await this.createPackage()
      await this.generateMetadata()
      
      console.log('\n✅ Déploiement terminé avec succès!')
      console.log(`📦 Package créé: bulletin-pev-${this.version}-${this.env}.zip`)
      console.log(`📄 Métadonnées: bulletin-pev-${this.version}-${this.env}.json`)
      
      if (this.env === 'development') {
        console.log('\n💡 Pour installer dans DHIS2:')
        console.log('1. Ouvrez DHIS2 → Apps → App Management')
        console.log('2. Cliquez sur "Installer une app"')
        console.log(`3. Sélectionnez le fichier bulletin-pev-${this.version}-${this.env}.zip`)
        console.log('4. Cliquez sur "Installer"')
      }
      
    } catch (error) {
      console.error('\n❌ Erreur durant le déploiement:', error.message)
      process.exit(1)
    }
  }
  
  async checkPrerequisites() {
    console.log('\n🔍 Vérification des prérequis...')
    
    // Vérifier Node.js
    try {
      const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim()
      console.log(`✅ Node.js: ${nodeVersion}`)
    } catch (error) {
      throw new Error('Node.js n\'est pas installé')
    }
    
    // Vérifier npm/yarn
    try {
      const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim()
      console.log(`✅ npm: ${npmVersion}`)
    } catch (error) {
      throw new Error('npm n\'est pas disponible')
    }
    
    // Vérifier les dépendances
    if (!fs.existsSync('node_modules')) {
      console.log('📦 Installation des dépendances...')
      execSync('npm install', { stdio: 'inherit' })
    }
    
    // Vérifier les fichiers essentiels
    const requiredFiles = [
      'package.json',
      'next.config.js',
      'd2.config.js',
      'src/App.js'
    ]
    
    for (const file of requiredFiles) {
      if (!fs.existsSync(file)) {
        throw new Error(`Fichier requis manquant: ${file}`)
      }
    }
    
    console.log('✅ Tous les prérequis sont satisfaits')
  }
  
  async cleanup() {
    console.log('\n🧹 Nettoyage des fichiers précédents...')
    
    const dirsToClean = ['.next', 'out', 'build', 'dist']
    
    for (const dir of dirsToClean) {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true })
        console.log(`🗑️  Supprimé: ${dir}/`)
      }
    }
    
    // Supprimer les anciens packages
    const existingPackages = fs.readdirSync('.')
      .filter(file => file.startsWith('bulletin-pev-') && file.endsWith('.zip'))
    
    for (const pkg of existingPackages) {
      fs.unlinkSync(pkg)
      console.log(`🗑️  Supprimé: ${pkg}`)
    }
    
    console.log('✅ Nettoyage terminé')
  }
  
  async build() {
    console.log('\n🔨 Build de l\'application...')
    
    // Configurer les variables d'environnement pour le build
    const buildEnv = {
      ...process.env,
      NODE_ENV: this.config.buildMode,
      NEXT_PUBLIC_VERSION: this.version,
      NEXT_PUBLIC_BUILD_TIME: this.timestamp,
      NEXT_PUBLIC_ENVIRONMENT: this.env
    }
    
    try {
      console.log(`📝 Mode de build: ${this.config.buildMode}`)
      
      // Linter le code
      console.log('🔍 Linting...')
      execSync('npm run lint', { stdio: 'inherit', env: buildEnv })
      
      // Exécuter les tests
      if (this.env !== 'development') {
        console.log('🧪 Tests...')
        execSync('npm run test -- --watchAll=false --coverage=false', { 
          stdio: 'inherit', 
          env: buildEnv 
        })
      }
      
      // Build Next.js
      console.log('⚡ Build Next.js...')
      execSync('npm run build', { stdio: 'inherit', env: buildEnv })
      
      console.log('✅ Build terminé avec succès')
      
    } catch (error) {
      throw new Error(`Échec du build: ${error.message}`)
    }
  }
  
  async validate() {
    console.log('\n✅ Validation des assets...')
    
    const outDir = 'out'
    if (!fs.existsSync(outDir)) {
      throw new Error('Dossier de build manquant')
    }
    
    // Vérifier les fichiers essentiels
    const requiredFiles = [
      'index.html',
      'manifest.json',
      '_next'
    ]
    
    for (const file of requiredFiles) {
      const filePath = path.join(outDir, file)
      if (!fs.existsSync(filePath)) {
        throw new Error(`Fichier build manquant: ${file}`)
      }
    }
    
    // Vérifier la taille des assets
    const stats = this.getDirectorySize(outDir)
    console.log(`📊 Taille totale: ${this.formatSize(stats.size)}`)
    console.log(`📁 Nombre de fichiers: ${stats.files}`)
    
    if (stats.size > 50 * 1024 * 1024) { // 50MB
      console.warn('⚠️  Package volumineux (>50MB), considérez l\'optimisation')
    }
    
    console.log('✅ Validation réussie')
  }
  
  async createPackage() {
    console.log('\n📦 Création du package...')
    
    const packageName = `bulletin-pev-${this.version}-${this.env}.zip`
    const output = fs.createWriteStream(packageName)
    const archive = archiver('zip', { zlib: { level: 9 } })
    
    return new Promise((resolve, reject) => {
      output.on('close', () => {
        const sizeKB = Math.round(archive.pointer() / 1024)
        console.log(`✅ Package créé: ${packageName} (${sizeKB} KB)`)
        resolve()
      })
      
      archive.on('error', reject)
      archive.pipe(output)
      
      // Ajouter tous les fichiers du dossier out
      archive.directory('out/', false)
      
      // Ajouter les fichiers de métadonnées
      if (fs.existsSync('manifest.webapp')) {
        archive.file('manifest.webapp', { name: 'manifest.webapp' })
      }
      
      archive.finalize()
    })
  }
  
  async generateMetadata() {
    console.log('\n📄 Génération des métadonnées...')
    
    const metadata = {
      name: 'Bulletin PEV',
      version: this.version,
      environment: this.env,
      buildTime: this.timestamp,
      buildMode: this.config.buildMode,
      dhis2MinVersion: '2.38',
      size: this.getDirectorySize('out').size,
      files: this.getDirectorySize('out').files,
      checksum: await this.calculateChecksum(`bulletin-pev-${this.version}-${this.env}.zip`),
      installation: {
        requirements: [
          'DHIS2 version 2.38 ou supérieure',
          'Droits administrateur pour l\'installation',
          'Programmes PEV configurés'
        ],
        steps: [
          'Télécharger le package ZIP',
          'Ouvrir DHIS2 → Apps → App Management',
          'Cliquer sur "Installer une app"',
          'Sélectionner le fichier ZIP',
          'Cliquer sur "Installer"',
          'Configurer l\'application via l\'onglet Paramétrage'
        ]
      },
      features: [
        'Configuration des bulletins PEV',
        'Génération automatique de rapports',
        'Export PDF, Word, PowerPoint',
        'Assistant IA pour l\'analyse',
        'Historique des bulletins',
        'Visualisations interactives'
      ],
      support: {
        documentation: 'README.md',
        installation: 'INSTALLATION.md',
        issues: 'https://github.com/org/pev-bulletin-dhis2/issues'
      }
    }
    
    const metadataFile = `bulletin-pev-${this.version}-${this.env}.json`
    fs.writeFileSync(metadataFile, JSON.stringify(metadata, null, 2))
    
    console.log(`✅ Métadonnées sauvegardées: ${metadataFile}`)
  }
  
  getDirectorySize(dir) {
    let size = 0
    let files = 0
    
    const traverse = (currentPath) => {
      const stats = fs.statSync(currentPath)
      
      if (stats.isDirectory()) {
        const items = fs.readdirSync(currentPath)
        for (const item of items) {
          traverse(path.join(currentPath, item))
        }
      } else {
        size += stats.size
        files++
      }
    }
    
    traverse(dir)
    return { size, files }
  }
  
  formatSize(bytes) {
    const units = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let unitIndex = 0
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`
  }
  
  async calculateChecksum(file) {
    const crypto = require('crypto')
    const data = fs.readFileSync(file)
    return crypto.createHash('sha256').update(data).digest('hex')
  }
}

// Script principal
async function main() {
  const environment = process.argv[2] || 'development'
  
  console.log('🏥 Script de déploiement - Module Bulletin PEV DHIS2')
  console.log('=' .repeat(60))
  
  try {
    const deployer = new BulletinPEVDeployer(environment)
    await deployer.deploy()
  } catch (error) {
    console.error('\n💥 Erreur fatale:', error.message)
    process.exit(1)
  }
}

// Exécuter si appelé directement
if (require.main === module) {
  main()
}

module.exports = BulletinPEVDeployer
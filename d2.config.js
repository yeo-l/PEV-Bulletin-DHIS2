const config = {
  type: 'app',
  name: 'pev-bulletin',
  title: 'Bulletin PEV',
  description: 'Module de bulletin PEV pour DHIS2',
  
  entryPoints: {
    app: './src/App.js'
  },
  
  minDHIS2Version: '2.41',
  
  pwa: {
    enabled: true,
    caching: {
      patternsToOmit: ['/api/']
    }
  }
}

module.exports = config
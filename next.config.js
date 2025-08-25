/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration pour l'intégration DHIS2
  basePath: process.env.NODE_ENV === 'production' ? '/api/apps/pev-bulletin' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/api/apps/pev-bulletin' : '',
  
  // Configuration des images
  images: {
    domains: [
      'localhost', 
      '127.0.0.1',
      // Ajouter ici les domaines DHIS2 autorisés
    ],
    unoptimized: true // Requis pour l'export statique
  },
  
  // Configuration pour l'export statique (compatible DHIS2)
  output: 'export',
  trailingSlash: true,
  
  // Optimisations de performance
  experimental: {
    optimizeCss: true,
    scrollRestoration: true,
  },
  
  // Compression et optimisation
  compress: true,
  
  // Configuration du cache
  generateBuildId: async () => {
    return 'pev-bulletin-' + Date.now()
  },
  
  // Configuration TypeScript (optionnel)
  typescript: {
    ignoreBuildErrors: false
  },
  
  // Configuration ESLint
  eslint: {
    ignoreDuringBuilds: false
  },
  
  // Variables d'environnement
  env: {
    DHIS2_BASE_URL: process.env.DHIS2_BASE_URL || '',
    DHIS2_API_VERSION: process.env.DHIS2_API_VERSION || '38',
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    NODE_ENV: process.env.NODE_ENV || 'development'
  },
  
  // Configuration webpack pour DHIS2
  webpack: (config, { dev, isServer }) => {
    // Configuration pour éviter les erreurs de modules côté client
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false
      }
    }
    
    // Configuration pour les bibliothèques externes
    config.externals = config.externals || []
    if (!isServer) {
      config.externals.push({
        'canvas': 'canvas',
        'jsdom': 'jsdom'
      })
    }
    
    // Optimisations pour la production
    if (!dev) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              chunks: 'all',
            },
            dhis2: {
              test: /[\\/]node_modules[\\/]@dhis2[\\/]/,
              name: 'dhis2',
              chunks: 'all',
              priority: 10
            },
            charts: {
              test: /[\\/]node_modules[\\/](recharts|d3|leaflet)[\\/]/,
              name: 'charts',
              chunks: 'all',
              priority: 5
            }
          }
        }
      }
    }
    
    return config
  },
  
  // Headers de sécurité
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  },
  
  // Redirections
  async redirects() {
    return [
      {
        source: '/',
        destination: '/bulletin',
        permanent: false
      }
    ]
  },
  
  // Configuration des API routes (si utilisées)
  async rewrites() {
    return [
      {
        source: '/api/dhis2/:path*',
        destination: `${process.env.DHIS2_BASE_URL}/api/:path*`
      }
    ]
  },
  
  // Configuration du serveur de développement
  async devServer() {
    return {
      port: 3000,
      host: '0.0.0.0'
    }
  },
  
  // Configuration des polyfills
  experimental: {
    esmExternals: false,
    serverComponentsExternalPackages: ['canvas', 'jsdom']
  },
  
  // Configuration pour éviter les warnings
  transpilePackages: [
    '@dhis2/ui',
    '@dhis2/app-runtime',
    '@dhis2/app-platform'
  ],
  
  // Configuration des chunks
  compiler: {
    styledComponents: false,
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn']
    } : false
  },
  
  // Configuration PWA (optionnel)
  pwa: {
    dest: 'public',
    disable: process.env.NODE_ENV === 'development',
    register: true,
    skipWaiting: true,
    runtimeCaching: [
      {
        urlPattern: /^https?.*/,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'offlineCache',
          expiration: {
            maxEntries: 200,
            maxAgeSeconds: 24 * 60 * 60 // 24 hours
          }
        }
      }
    ]
  },
  
  // Configuration des métadonnées
  publicRuntimeConfig: {
    appName: 'Bulletin PEV',
    appVersion: '1.0.0',
    dhis2Version: process.env.DHIS2_API_VERSION || '38'
  },
  
  // Configuration de la compression
  compress: true,
  
  // Configuration des pages à générer statiquement
  generateStaticParams: () => [
    { params: { page: 'config' } },
    { params: { page: 'generate' } },
    { params: { page: 'history' } }
  ],
  
  // Configuration des optimisations
  optimizeFonts: true,
  
  // Configuration du bundle analyzer (développement)
  ...(process.env.ANALYZE === 'true' && {
    webpack: (config, { isServer }) => {
      if (!isServer) {
        const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer')
        config.plugins.push(
          new BundleAnalyzerPlugin({
            analyzerMode: 'server',
            analyzerPort: 8888,
            openAnalyzer: true
          })
        )
      }
      return config
    }
  })
}

module.exports = nextConfig

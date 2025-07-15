module.exports = {
  root: true,
  
  // Environnements
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true,
  },
  
  // Extensions des configurations
  extends: [
    'eslint:recommended',
    'next/core-web-vitals',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:import/recommended',
    'plugin:import/errors',
    'plugin:import/warnings',
  ],
  
  // Parser et options
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  
  // Plugins
  plugins: [
    'react',
    'react-hooks',
    'jsx-a11y',
    'import',
  ],
  
  // Configuration des règles
  rules: {
    // Règles générales JavaScript
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'error',
    'no-alert': 'warn',
    'no-unused-vars': ['error', { 
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_' 
    }],
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-arrow-callback': 'error',
    'arrow-spacing': 'error',
    'no-duplicate-imports': 'error',
    'no-useless-return': 'error',
    'no-useless-concat': 'error',
    'no-unreachable': 'error',
    'no-undef': 'error',
    'eqeqeq': ['error', 'always'],
    'curly': ['error', 'all'],
    'brace-style': ['error', '1tbs'],
    'comma-dangle': ['error', 'never'],
    'indent': ['error', 2, { SwitchCase: 1 }],
    'quotes': ['error', 'single', { avoidEscape: true }],
    'semi': ['error', 'never'],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'computed-property-spacing': ['error', 'never'],
    'space-in-parens': ['error', 'never'],
    'space-before-blocks': 'error',
    'keyword-spacing': 'error',
    'space-infix-ops': 'error',
    'comma-spacing': ['error', { before: false, after: true }],
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    'func-call-spacing': ['error', 'never'],
    'trailing-comma': 'off',
    
    // Règles React
    'react/react-in-jsx-scope': 'off', // Next.js auto-import
    'react/prop-types': 'off', // TypeScript gère cela
    'react/display-name': 'warn',
    'react/jsx-uses-react': 'off', // Next.js auto-import
    'react/jsx-uses-vars': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-duplicate-props': 'error',
    'react/jsx-no-undef': 'error',
    'react/jsx-pascal-case': 'error',
    'react/jsx-tag-spacing': ['error', { beforeSelfClosing: 'always' }],
    'react/jsx-curly-spacing': ['error', { when: 'never' }],
    'react/jsx-boolean-value': ['error', 'never'],
    'react/jsx-wrap-multilines': ['error', {
      declaration: 'parens-new-line',
      assignment: 'parens-new-line',
      return: 'parens-new-line',
      arrow: 'parens-new-line',
      condition: 'parens-new-line',
      logical: 'parens-new-line',
    }],
    'react/self-closing-comp': ['error', {
      component: true,
      html: true,
    }],
    'react/jsx-fragments': ['error', 'syntax'],
    'react/no-array-index-key': 'warn',
    'react/no-unused-state': 'error',
    'react/no-danger': 'warn',
    'react/no-did-mount-set-state': 'error',
    'react/no-did-update-set-state': 'error',
    'react/no-will-update-set-state': 'error',
    'react/no-direct-mutation-state': 'error',
    'react/prefer-stateless-function': 'warn',
    'react/sort-comp': ['error', {
      order: [
        'static-methods',
        'lifecycle',
        'everything-else',
        'render',
      ],
    }],
    
    // Règles React Hooks
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    
    // Règles d'accessibilité
    'jsx-a11y/alt-text': 'error',
    'jsx-a11y/anchor-has-content': 'error',
    'jsx-a11y/aria-role': 'error',
    'jsx-a11y/img-redundant-alt': 'error',
    'jsx-a11y/mouse-events-have-key-events': 'error',
    'jsx-a11y/no-access-key': 'error',
    'jsx-a11y/role-has-required-aria-props': 'error',
    'jsx-a11y/role-supports-aria-props': 'error',
    'jsx-a11y/tabindex-no-positive': 'error',
    'jsx-a11y/heading-has-content': 'error',
    'jsx-a11y/html-has-lang': 'error',
    'jsx-a11y/lang': 'error',
    'jsx-a11y/no-distracting-elements': 'error',
    'jsx-a11y/scope': 'error',
    'jsx-a11y/click-events-have-key-events': 'warn',
    'jsx-a11y/no-static-element-interactions': 'warn',
    'jsx-a11y/anchor-is-valid': ['error', {
      components: ['Link'],
      specialLink: ['hrefLeft', 'hrefRight'],
      aspects: ['invalidHref', 'preferButton'],
    }],
    
    // Règles d'import
    'import/order': ['error', {
      groups: [
        'builtin',
        'external',
        'internal',
        'parent',
        'sibling',
        'index',
      ],
      'newlines-between': 'never',
      alphabetize: {
        order: 'asc',
        caseInsensitive: true,
      },
    }],
    'import/no-unresolved': 'error',
    'import/named': 'error',
    'import/default': 'error',
    'import/no-absolute-path': 'error',
    'import/no-self-import': 'error',
    'import/no-cycle': 'error',
    'import/no-useless-path-segments': 'error',
    'import/newline-after-import': 'error',
    'import/no-duplicates': 'error',
    'import/extensions': ['error', 'ignorePackages', {
      js: 'never',
      jsx: 'never',
      ts: 'never',
      tsx: 'never',
    }],
  },
  
  // Configuration des paramètres
  settings: {
    react: {
      version: 'detect',
    },
    'import/resolver': {
      node: {
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
      },
      alias: {
        map: [
          ['@', './src'],
          ['@/components', './src/components'],
          ['@/utils', './src/utils'],
          ['@/hooks', './src/hooks'],
          ['@/services', './src/services'],
          ['@/styles', './src/styles'],
        ],
        extensions: ['.js', '.jsx', '.ts', '.tsx'],
      },
    },
  },
  
  // Configurations spécifiques par type de fichier
  overrides: [
    // Configuration pour les fichiers de test
    {
      files: ['**/__tests__/**/*', '**/*.test.*', '**/*.spec.*'],
      env: {
        jest: true,
      },
      rules: {
        'no-console': 'off',
        'import/no-extraneous-dependencies': ['error', {
          devDependencies: true,
        }],
      },
    },
    
    // Configuration pour les fichiers de configuration
    {
      files: [
        '*.config.js',
        '*.config.ts',
        '.eslintrc.js',
        'jest.config.js',
        'tailwind.config.js',
        'postcss.config.js',
        'next.config.js',
      ],
      env: {
        node: true,
      },
      rules: {
        'no-console': 'off',
        'import/no-extraneous-dependencies': ['error', {
          devDependencies: true,
        }],
      },
    },
    
    // Configuration pour les fichiers de build
    {
      files: ['scripts/**/*', 'tools/**/*'],
      env: {
        node: true,
      },
      rules: {
        'no-console': 'off',
        'import/no-extraneous-dependencies': ['error', {
          devDependencies: true,
        }],
      },
    },
    
    // Configuration spécifique au module PEV
    {
      files: ['src/components/**/*'],
      rules: {
        // Composants doivent avoir des prop-types ou TypeScript
        'react/prop-types': 'off', // Utilisation de TypeScript à la place
        
        // Encourager l'utilisation de composants fonctionnels
        'react/prefer-stateless-function': 'error',
        
        // Composants doivent avoir un display name pour le debug
        'react/display-name': 'error',
      },
    },
    
    // Configuration pour les hooks personnalisés
    {
      files: ['src/hooks/**/*'],
      rules: {
        // Les hooks doivent commencer par 'use'
        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'error',
      },
    },
    
    // Configuration pour les utilitaires
    {
      files: ['src/utils/**/*'],
      rules: {
        // Pas de restrictions particulières pour les utilitaires
        'no-console': 'warn',
      },
    },
    
    // Configuration pour les services
    {
      files: ['src/services/**/*'],
      rules: {
        // Services peuvent utiliser console pour le debug
        'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
        
        // Gérer les erreurs async correctement
        'prefer-promise-reject-errors': 'error',
      },
    },
  ],
  
  // Ignorer certains fichiers/dossiers
  ignorePatterns: [
    'node_modules/',
    '.next/',
    'out/',
    'build/',
    'dist/',
    'coverage/',
    '*.min.js',
    'public/',
    '!.eslintrc.js',
  ],
}
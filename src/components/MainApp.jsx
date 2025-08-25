import React, { useState, useCallback, lazy, Suspense } from 'react'
import { 
  Menu, 
  MenuItem, 
  HeaderBar,
  Button,
  CircularLoader
} from '@dhis2/ui'
import { FileText, Settings, Bot, History } from 'lucide-react'

// Lazy loading pour optimiser les performances
const BulletinConfig = lazy(() => import('./BulletinConfig/BulletinConfig'))
const BulletinGenerator = lazy(() => import('./BulletinGenerator/BulletinGenerator'))
const BulletinHistory = lazy(() => import('./BulletinHistory/BulletinHistory'))
const AIAssistant = lazy(() => import('./AIAssistant/AIAssistant'))

const MainApp = () => {
  const [activeTab, setActiveTab] = useState('config')
  const [showAI, setShowAI] = useState(false)

  const menuItems = [
    { id: 'config', label: 'Paramétrage', icon: Settings },
    { id: 'generate', label: 'Générer Bulletin', icon: FileText },
    { id: 'history', label: 'Historique', icon: History }
  ]

  // Utilisation de useCallback pour optimiser les re-renders
  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId)
  }, [])

  const toggleAI = useCallback(() => {
    setShowAI(prev => !prev)
  }, [])

  const renderContent = () => {
    const LoadingFallback = () => (
      <div className="flex items-center justify-center h-64">
        <CircularLoader />
      </div>
    )

    switch(activeTab) {
      case 'config':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <BulletinConfig />
          </Suspense>
        )
      case 'generate':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <BulletinGenerator />
          </Suspense>
        )
      case 'history':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <BulletinHistory />
          </Suspense>
        )
      default:
        return (
          <Suspense fallback={<LoadingFallback />}>
            <BulletinConfig />
          </Suspense>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <HeaderBar appName="Bulletin PEV" />
      
      <div className="flex">
        {/* Sidebar Menu */}
        <div className="w-64 bg-white shadow-sm h-screen overflow-y-auto">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold text-gray-800">
              Bulletin PEV
            </h2>
          </div>
          
          <Menu>
            {menuItems.map(item => {
              const Icon = item.icon
              return (
                <MenuItem
                  key={item.id}
                  label={
                    <div className="flex items-center gap-3">
                      <Icon size={18} />
                      {item.label}
                    </div>
                  }
                  active={activeTab === item.id}
                  onClick={() => handleTabChange(item.id)}
                />
              )
            })}
          </Menu>
          
          <div className="p-4 border-t mt-auto">
            <Button
              secondary
              small
              onClick={toggleAI}
              icon={<Bot size={16} />}
            >
              Assistant IA
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </div>

        {/* AI Assistant Sidebar */}
        {showAI && (
          <div className="w-80 bg-white border-l shadow-sm">
            <Suspense fallback={
              <div className="flex items-center justify-center h-32">
                <CircularLoader small />
              </div>
            }>
              <AIAssistant />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  )
}

export default MainApp
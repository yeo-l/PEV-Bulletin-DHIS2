import React, { useState } from 'react'
import { 
  Menu, 
  MenuItem, 
  HeaderBar,
  Button
} from '@dhis2/ui'
import BulletinConfig from './BulletinConfig/BulletinConfig'
import BulletinGenerator from './BulletinGenerator/BulletinGenerator'
import BulletinHistory from './BulletinHistory/BulletinHistory'
import AIAssistant from './AIAssistant/AIAssistant'
import { FileText, Settings, Bot, History } from 'lucide-react'

const MainApp = () => {
  const [activeTab, setActiveTab] = useState('config')
  const [showAI, setShowAI] = useState(false)

  const menuItems = [
    { id: 'config', label: 'Paramétrage', icon: Settings },
    { id: 'generate', label: 'Générer Bulletin', icon: FileText },
    { id: 'history', label: 'Historique', icon: History }
  ]

  const renderContent = () => {
    switch(activeTab) {
      case 'config':
        return <BulletinConfig />
      case 'generate':
        return <BulletinGenerator />
      case 'history':
        return <BulletinHistory />
      default:
        return <BulletinConfig />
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
                  onClick={() => setActiveTab(item.id)}
                />
              )
            })}
          </Menu>
          
          <div className="p-4 border-t mt-auto">
            <Button
              secondary
              small
              onClick={() => setShowAI(!showAI)}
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
            <AIAssistant />
          </div>
        )}
      </div>
    </div>
  )
}

export default MainApp
import React from 'react'
import { DataProvider } from '@dhis2/app-runtime'
import { CssReset, CssVariables } from '@dhis2/ui'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import MainApp from './components/MainApp'
import './styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2
    }
  }
})

const getAppConfig = () => {
  const isBrowser = typeof window !== 'undefined'
  const baseUrl = process.env.NEXT_PUBLIC_DHIS2_BASE_URL || process.env.DHIS2_BASE_URL || (isBrowser ? window.location.origin : '')
  const apiVersion = Number(process.env.NEXT_PUBLIC_DHIS2_API_VERSION || process.env.DHIS2_API_VERSION || 38)
  return { baseUrl, apiVersion }
}

function App() {
  return (
    <DataProvider config={getAppConfig()}>
      <QueryClientProvider client={queryClient}>
        <CssReset />
        <CssVariables />
        <div className="dhis2-integration">
          <MainApp />
        </div>
      </QueryClientProvider>
    </DataProvider>
  )
}

export default App
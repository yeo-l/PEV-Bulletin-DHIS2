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

const appConfig = {
  baseUrl: process.env.REACT_APP_DHIS2_BASE_URL || window.location.origin,
  apiVersion: 38
}

function App() {
  return (
    <DataProvider config={appConfig}>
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
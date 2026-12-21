import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter'

import { desktop } from '@/shared/api'

import { App } from './App'
import { cacheLifetime } from './constants'

const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: cacheLifetime,
      gcTime: cacheLifetime,
      retry: false,
      refetchOnWindowFocus: false,
      networkMode: 'always',
    },
    mutations: { retry: false, networkMode: 'always' },
  },
})

document.documentElement.lang = desktop.language
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)

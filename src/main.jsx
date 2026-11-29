import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PrefsProvider } from './lib/i18n.jsx'
import { AuthProvider } from './lib/auth.jsx'
import { StoreProvider } from './lib/store.jsx'
import App from './App.jsx'
import './index.css'
const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30000, retry: 1 } } })
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={qc}>
      <PrefsProvider>
        <BrowserRouter>
          <AuthProvider>
            <StoreProvider>
              <App />
            </StoreProvider>
          </AuthProvider>
        </BrowserRouter>
      </PrefsProvider>
    </QueryClientProvider>
  </StrictMode>
)

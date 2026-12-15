import React from 'react'
import ReactDOM from 'react-dom/client'
// Self-hosted and bundled — no CDN request, so the app still renders offline.
import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthContext'
import { SettingsProvider } from './settings/SettingsContext'
import { ScenarioProvider } from './core/ScenarioContext'
import { DemoProvider } from './demo/DemoContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <SettingsProvider>
        <ScenarioProvider>
          <DemoProvider>
            <App />
          </DemoProvider>
        </ScenarioProvider>
      </SettingsProvider>
    </AuthProvider>
  </React.StrictMode>,
)

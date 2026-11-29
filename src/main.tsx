import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import '@fontsource/chakra-petch/500.css'
import '@fontsource/chakra-petch/700.css'
import '@fontsource-variable/jetbrains-mono'
import './styles/base.css'
import './styles/boot.css'
import './styles/os.css'
import './styles/apps.css'
import './styles/macos.css'
import './styles/linux.css'
import App from './App.tsx'
import { startCloud } from './core/cloud'

startCloud()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

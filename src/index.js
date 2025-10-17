import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { LangProvider } from './context/LangContext'
import './index.css'
import App from './App.jsx'
import StartPage from './pages/StartPage.jsx'
import DailyPlanner from './pages/DailyPlanner.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <ThemeProvider>
        <LangProvider>
          <Routes>
            <Route path="/" element={<StartPage />} />
            <Route path="/login" element={<App />} />
            <Route path="/tracker" element={<App />} />
            <Route path="/planner" element={<DailyPlanner />} />
          </Routes>
        </LangProvider>
      </ThemeProvider>
    </Router>
  </StrictMode>,
)

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'

// Pages
import { Home } from '@/pages/Home'
import { HostDashboard } from '@/pages/host/Dashboard'
import { HostQuiz } from '@/pages/host/Quiz'
import { ParticipantJoin } from '@/pages/participant/Join'
import { ParticipantQuiz } from '@/pages/participant/Quiz'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          
          {/* Host Routes */}
          <Route path="/host/dashboard" element={<HostDashboard />} />
          <Route path="/host/quiz/:quizId" element={<HostQuiz />} />
          
          {/* Participant Routes */}
          <Route path="/participant/join" element={<ParticipantJoin />} />
          <Route path="/participant/quiz/:quizId" element={<ParticipantQuiz />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App

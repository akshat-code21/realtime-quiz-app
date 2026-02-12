import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Home } from "@/pages/Home";
import { HostDashboard } from "@/pages/HostDashboard";
import { JoinQuiz } from "@/pages/JoinQuiz";
import { ParticipantGame } from "@/pages/ParticipantGame";
import { HostLiveView } from "@/pages/HostLiveView";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          
          {/* Host Routes */}
          <Route path="/host/dashboard" element={<HostDashboard />} />
          <Route path="/host/live/:id" element={<HostLiveView />} />
          
          {/* Participant Routes */}
          <Route path="/join" element={<JoinQuiz />} />
          <Route path="/play/:code" element={<ParticipantGame />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
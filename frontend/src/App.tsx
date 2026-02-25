import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/context/ThemeContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { GuestRoute } from "@/components/GuestRoute";
import { AxiosAuthSetup } from "@/api/AxiosAuthSetup";
import { Landing } from "@/pages/Landing";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";
import { HostDashboard } from "@/pages/HostDashboard";
import { CreateQuiz } from "@/pages/CreateQuiz";
import { JoinQuiz } from "@/pages/JoinQuiz";
import { LiveQuiz } from "@/pages/LiveQuiz";
import { QuizResults } from "@/pages/QuizResults";
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import EditQuiz from "./pages/EditQuiz";
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from "@vercel/analytics/react";

const queryClient = new QueryClient()
export default function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AxiosAuthSetup />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <HostDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create"
              element={
                <ProtectedRoute>
                  <CreateQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/join"
              element={
                <ProtectedRoute>
                  <JoinQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz/:id/live"
              element={
                <ProtectedRoute>
                  <LiveQuiz />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quiz/:id/results"
              element={
                <ProtectedRoute>
                  <QuizResults />
                </ProtectedRoute>
              }
            />
            <Route path="/quiz/:id/edit" element={
              <ProtectedRoute>
                <EditQuiz />
              </ProtectedRoute>
              }/>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ThemeProvider>
        <ReactQueryDevtools initialIsOpen={false} />
        <SpeedInsights />
        <Analytics />
      </QueryClientProvider>
    </BrowserRouter>
  );
}

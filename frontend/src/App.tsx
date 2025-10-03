import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CoursePage } from './pages/CoursePage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { StudentsPage } from './pages/StudentsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Redirect root to /course */}
          <Route path="/" element={<Navigate to="/course" replace />} />
          
          {/* Main routes */}
          <Route path="/course" element={<CoursePage />} />
          <Route path="/course/:id" element={<CourseDetailPage />} />
          <Route path="/students" element={<StudentsPage />} />
          
          {/* Fallback for unknown routes */}
          <Route path="*" element={<Navigate to="/course" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
import { Routes, Route, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut, useAuth } from '@insforge/react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Newsletters from './pages/Newsletters';
import CreateNewsletter from './pages/CreateNewsletter';
import EditNewsletter from './pages/EditNewsletter';
import Subscribers from './pages/Subscribers';
import Analytics from './pages/Analytics';
import Layout from './components/Layout';
import './App.css';

function App() {
  const { isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={
          <>
            <SignedOut>
              <LandingPage />
            </SignedOut>
            <SignedIn>
              <Navigate to="/dashboard" replace />
            </SignedIn>
          </>
        } />
        
        <Route element={
          <SignedIn>
            <Layout />
          </SignedIn>
        }>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/newsletters" element={<Newsletters />} />
          <Route path="/newsletters/create" element={<CreateNewsletter />} />
          <Route path="/newsletters/:id/edit" element={<EditNewsletter />} />
          <Route path="/subscribers" element={<Subscribers />} />
          <Route path="/analytics" element={<Analytics />} />
        </Route>

        <Route path="*" element={
          <>
            <SignedOut>
              <Navigate to="/" replace />
            </SignedOut>
            <SignedIn>
              <Navigate to="/dashboard" replace />
            </SignedIn>
          </>
        } />
      </Routes>
    </div>
  );
}

export default App;


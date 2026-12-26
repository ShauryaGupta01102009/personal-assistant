import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DataProvider } from './lib/store';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Academics } from './pages/Academics';
import { Exams } from './pages/Exams';
import { Universities } from './pages/Universities';
import { Competitions } from './pages/Competitions';
import { Research } from './pages/Research';
import { Skills } from './pages/Skills';
import { Business } from './pages/Business';
import { Languages } from './pages/Languages';
import { Fitness } from './pages/Fitness';
import { ContentPage } from './pages/Content';
import { Tasks } from './pages/Tasks';
import { Analytics } from './pages/Analytics';
import { Planner } from './pages/Planner';
import { SettingsPage } from './pages/Settings';
import { Assistant } from './pages/Assistant';
import { Intel } from './pages/Intel';
import { Opportunities } from './pages/Opportunities';

export default function App() {
  return (
    <DataProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="academics" element={<Academics />} />
            <Route path="exams" element={<Exams />} />
            <Route path="universities" element={<Universities />} />
            <Route path="research" element={<Research />} />
            <Route path="competitions" element={<Competitions />} />
            <Route path="skills" element={<Skills />} />
            <Route path="business" element={<Business />} />
            <Route path="languages" element={<Languages />} />
            <Route path="fitness" element={<Fitness />} />
            <Route path="content" element={<ContentPage />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="intel" element={<Intel />} />
            <Route path="opportunities" element={<Opportunities />} />
            <Route path="planner" element={<Planner />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </DataProvider>
  );
}

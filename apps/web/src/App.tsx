import { AppShell } from '@mantine/core';
import { Routes, Route } from 'react-router';
import { AppHeader } from './components/AppHeader.js';
import { CohortsPage } from './pages/CohortsPage.js';
import { CohortHealthPage } from './pages/CohortHealthPage.js';
import { GroupHealthDetailPage } from './pages/GroupHealthDetailPage.js';
import { ParticipantsByDepartmentPage } from './pages/ParticipantsByDepartmentPage.js';
import { ParticipantsByLocationPage } from './pages/ParticipantsByLocationPage.js';

export default function App() {
  return (
    <AppShell header={{ height: 52 }}>
      <AppHeader />
      <AppShell.Main>
        <Routes>
          <Route path="/" element={<CohortsPage />} />
          <Route path="/cohorts/:cohortId/health" element={<CohortHealthPage />} />
          <Route path="/cohorts/:cohortId/groups/:groupId" element={<GroupHealthDetailPage />} />
          <Route path="/participants/by-department" element={<ParticipantsByDepartmentPage />} />
          <Route path="/participants/by-location" element={<ParticipantsByLocationPage />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  );
}

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/Layout/MainLayout';
import Dashboard from '@/pages/Dashboard';
import ProcessCardList from '@/pages/ProcessCard/List';
import ProcessCardDetail from '@/pages/ProcessCard/Detail';
import FurnacePlan from '@/pages/FurnacePlan';
import CarburizingList from '@/pages/Carburizing/List';
import CarburizingDetail from '@/pages/Carburizing/Detail';
import TemperingList from '@/pages/Tempering/List';
import TemperingDetail from '@/pages/Tempering/Detail';
import Metallographic from '@/pages/Metallographic';
import Hardness from '@/pages/Hardness';
import Deformation from '@/pages/Deformation';
import Traceability from '@/pages/Traceability';
import TraceabilityDetail from '@/pages/Traceability/Detail';

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/process-card" element={<ProcessCardList />} />
          <Route path="/process-card/:id" element={<ProcessCardDetail />} />
          <Route path="/furnace-plan" element={<FurnacePlan />} />
          <Route path="/carburizing" element={<CarburizingList />} />
          <Route path="/carburizing/:id" element={<CarburizingDetail />} />
          <Route path="/tempering" element={<TemperingList />} />
          <Route path="/tempering/:id" element={<TemperingDetail />} />
          <Route path="/metallographic" element={<Metallographic />} />
          <Route path="/hardness" element={<Hardness />} />
          <Route path="/deformation" element={<Deformation />} />
          <Route path="/traceability" element={<Traceability />} />
          <Route path="/traceability/:furnaceNo" element={<TraceabilityDetail />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
};

export default AppRouter;

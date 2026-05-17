import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Prescriptions from './pages/Prescriptions';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Backup from './pages/Backup';
import About from './pages/About';
import PatientReport from './pages/PatientReport';
import AdminReport from './pages/AdminReport';
import PrescriptionPrint from './pages/PrescriptionPrint';
import OrderInvoice from './pages/OrderInvoice';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="patients" element={<Patients />} />
            <Route path="prescriptions" element={<Prescriptions />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="orders" element={<Orders />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="backup" element={<Backup />} />
            <Route path="about" element={<About />} />
          </Route>
          {/* Standalone print pages — no sidebar */}
          <Route path="/print/patient/:id" element={<PatientReport />} />
          <Route path="/print/admin" element={<AdminReport />} />
          <Route path="/print/prescription/:id" element={<PrescriptionPrint />} />
          <Route path="/print/order/:id" element={<OrderInvoice />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

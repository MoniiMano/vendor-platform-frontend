import './App.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import RegisterPage from './pages/RegisterPage';
import VendorDetailPage from './pages/VendorDetailPage';
import VendorEditPage from './pages/VendorEditPage';
import VendorsListPage from './pages/VendorsListPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegisterPage />} />
        <Route path="/vendors" element={<VendorsListPage />} />
        <Route path="/vendors/:vendorId" element={<VendorDetailPage />} />
        <Route path="/vendors/:vendorId/edit" element={<VendorEditPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
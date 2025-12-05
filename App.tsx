import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Portal from './pages/Portal';
import Dashboard from './pages/Dashboard';
import BatchList from './pages/BatchList';
import BatchDetails from './pages/BatchDetails';
import SubBatchDetails from './pages/SubBatchDetails';
import InventoryManager from './pages/InventoryManager';
import VendorManager from './pages/VendorManager';
import VendorDetails from './pages/VendorDetails';
import EmployeeManager from './pages/EmployeeManager';
import EmployeeDetails from './pages/EmployeeDetails';
import CustomerManager from './pages/CustomerManager';
import CustomerDetails from './pages/CustomerDetails';
import Profile from './pages/Profile';
import { InventoryCategory } from './types';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Main Portal */}
          <Route path="/" element={<Portal />} />
          
          {/* Production Floor */}
          <Route path="/production" element={<Dashboard />} />
          <Route path="/batches" element={<BatchList />} />
          <Route path="/batches/:id" element={<BatchDetails />} />
          <Route path="/sub-batches/:id" element={<SubBatchDetails />} />
          
          {/* Inventory Routes */}
          <Route 
            path="/fabrics" 
            element={<InventoryManager category={InventoryCategory.FABRIC} title="Fabrics" />} 
          />
          <Route 
            path="/accessories" 
            element={<InventoryManager category={InventoryCategory.ACCESSORY} title="Accessories" />} 
          />
          <Route 
            path="/materials" 
            element={<InventoryManager category={InventoryCategory.MATERIAL} title="Materials" />} 
          />
          
          {/* Other Modules */}
          <Route path="/vendors" element={<VendorManager />} />
          <Route path="/vendors/:id" element={<VendorDetails />} />

          <Route path="/employees" element={<EmployeeManager />} />
          <Route path="/employees/:id" element={<EmployeeDetails />} />

          <Route path="/customers" element={<CustomerManager />} />
          <Route path="/customers/:id" element={<CustomerDetails />} />
          
          <Route path="/profile" element={<Profile />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
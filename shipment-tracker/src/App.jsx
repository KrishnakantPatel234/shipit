import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CreateShipment from './pages/CreateShipment';
import ShipmentDetail from './pages/ShipmentDetail';
import Tracking from './pages/Tracking';
import Alerts from './pages/Alerts';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState([]);

  return (
    <>
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <Navbar 
            darkMode={darkMode} 
            setDarkMode={setDarkMode}
            notifications={notifications}
          />
          <Sidebar />
          <main className="lg:pl-64 pt-16">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/shipment/create" element={<CreateShipment />} />
                <Route path="/shipment/:id" element={<ShipmentDetail />} />
                <Route path="/shipment/:id/tracking" element={<Tracking />} />
                <Route path="/alerts" element={<Alerts />} />
              </Routes>
            </AnimatePresence>
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              className: 'dark:bg-gray-800 dark:text-white',
            }}
          />
        </div>
      </div>
    </>
  );
}

export default App;
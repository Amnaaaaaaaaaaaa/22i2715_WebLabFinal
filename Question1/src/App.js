import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardProvider } from './context/DashboardContext';
import Sidebar from './components/Sidebar';
import Analytics from './pages/Analytics';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import Ecommerce from './pages/Ecommerce';
import Logistics from './pages/Logistics';

export default function App() {
  return (
    <BrowserRouter>
      <DashboardProvider>
        <div style={styles.app}>
          <Sidebar />
          <main style={styles.main}>
            <Routes>
              <Route path="/" element={<Analytics />} />
              <Route path="/products" element={<Products />} />
              <Route path="/add-product" element={<AddProduct />} />
              <Route path="/add-product/:id" element={<AddProduct />} />
              <Route path="/ecommerce" element={<Ecommerce />} />
              <Route path="/logistics" element={<Logistics />} />
            </Routes>
          </main>
        </div>
      </DashboardProvider>
    </BrowserRouter>
  );
}

const styles = {
  app: { display: 'flex', minHeight: '100vh' },
  main: { flex: 1, overflowY: 'auto', overflowX: 'hidden', background: 'var(--bg-base)' },
};

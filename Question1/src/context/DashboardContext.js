import React, { createContext, useContext, useState, useCallback } from 'react';

const DashboardContext = createContext(null);

const generateChartData = (timeRange) => {
  const configs = {
    '12 months': { points: 12, labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], baseVisitors: 4000, basePageviews: 8000 },
    '30 days':   { points: 10, labels: ['1','4','7','10','13','16','19','22','25','28'], baseVisitors: 1200, basePageviews: 2800 },
    '7 days':    { points: 7,  labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], baseVisitors: 350, basePageviews: 700 },
    '24 hours':  { points: 8,  labels: ['1am','4am','7am','10am','1pm','4pm','7pm','10pm'], baseVisitors: 80, basePageviews: 160 },
  };
  const cfg = configs[timeRange] || configs['12 months'];
  return cfg.labels.map((label, i) => ({
    label,
    visitors: Math.floor(cfg.baseVisitors * (0.6 + Math.random() * 0.8) + i * 40),
    pageviews: Math.floor(cfg.basePageviews * (0.5 + Math.random() * 0.9) + i * 80),
    activeUsers: Math.floor(200 + Math.random() * 300),
    bounceRate: +(40 + Math.random() * 25).toFixed(1),
  }));
};

const generateKPIs = (timeRange) => ({
  uniqueVisitors: Math.floor(8000 + Math.random() * 4000),
  totalPageviews:  Math.floor(24000 + Math.random() * 10000),
  bounceRate:      +(42 + Math.random() * 18).toFixed(1),
  visitDuration:   +(2.5 + Math.random() * 2).toFixed(1),
});

export function DashboardProvider({ children }) {
  const [timeRange, setTimeRange] = useState('12 months');
  const [chartData, setChartData] = useState(() => generateChartData('12 months'));
  const [kpis, setKpis] = useState(() => generateKPIs('12 months'));
  const [productList, setProductList] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [logisticsFilters, setLogisticsFilters] = useState({ status: 'all', carrier: 'all' });

  const updateTimeRange = useCallback((range) => {
    setTimeRange(range);
    setChartData(generateChartData(range));
    setKpis(generateKPIs(range));
  }, []);

  const updateProductList = useCallback((products) => {
    setProductList(products);
  }, []);

  const addProduct = useCallback((product) => {
    setProductList(prev => [product, ...prev]);
  }, []);

  const editProduct = useCallback((updatedProduct) => {
    setProductList(prev => prev.map(p => p.id === updatedProduct.id ? { ...p, ...updatedProduct } : p));
  }, []);

  const deleteProduct = useCallback((id) => {
    setProductList(prev => prev.filter(p => p.id !== id));
  }, []);

  return (
    <DashboardContext.Provider value={{
      timeRange, updateTimeRange,
      chartData, kpis,
      productList, updateProductList, addProduct, editProduct, deleteProduct,
      selectedProductId, setSelectedProductId,
      logisticsFilters, setLogisticsFilters,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}

import { useState, useEffect } from 'react';
import Grid from './components/Grid';
import DebugPanel from './components/DebugPanel';
import './App.css';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/transactions.json')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="app">
      <h1>Financial Data Grid</h1>
      <Grid data={data} setData={setData} />
      <DebugPanel data={data} />
    </div>
  );
}

export default App;
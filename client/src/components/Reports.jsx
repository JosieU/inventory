import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../utils/api';

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    // Load today's report by default
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    setEndDate(today);
    loadReport(today, today);
  }, []);

  const loadReport = async (start, end) => {
    setLoading(true);
    try {
      const response = await reportsAPI.getReport(start, end);
      setReport(response.data);
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    if (startDate && endDate) {
      loadReport(startDate, endDate);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: '24px', color: 'white' }}>Raporo z'ibicuruzwa</h1>
      
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Suzuma Raporo ku Tariki</h2>
        <form onSubmit={handleFilter} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '20px', alignItems: 'end' }}>
          <div className="form-group">
            <label>Itariki y'itangiriro</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Itariki y'iherezo</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Buri gushakisha...' : 'Kora Raporo'}
          </button>
        </form>
      </div>

      {report && (
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>
            Raporo: {startDate} kugeza {endDate}
          </h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Umubare wose w'ibyagurishwe</h3>
              <div className="value">{report.totals.total_sold}</div>
            </div>
            <div className="stat-card">
              <h3>Amafaranga yose yinjiye</h3>
              <div className="value">{report.totals.total_revenue.toLocaleString()}</div>
            </div>
          </div>

          {report.transactions.length === 0 ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: '40px' }}>
              Nta byabaye byabonetse mu tariki zose
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Itariki</th>
                  <th>Izina ry'icuruzwa</th>
                  <th>Umubare w'ibanze</th>
                  <th>Wasigaye</th>
                  <th>Byagurishwe</th>
                  <th>Igiciro cy'umwe</th>
                  <th>Amafaranga yinjiye</th>
                  <th>Byashyizweho na</th>
                </tr>
              </thead>
              <tbody>
                {report.transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.date}</td>
                    <td>{transaction.product_name}</td>
                    <td>{transaction.initial_quantity}</td>
                    <td>{transaction.remaining_quantity}</td>
                    <td style={{ color: '#10b981', fontWeight: '600' }}>{transaction.sold_quantity}</td>
                    <td>{parseFloat(transaction.unit_price).toLocaleString()}</td>
                    <td style={{ color: '#059669', fontWeight: '600' }}>
                      {parseFloat(transaction.revenue).toLocaleString()}
                    </td>
                    <td>{transaction.entered_by_name || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default Reports;


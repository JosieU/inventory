import React, { useState, useEffect } from 'react';
import { productsAPI, transactionsAPI } from '../utils/api';
import PasswordModal from './PasswordModal';

function EndOfDay() {
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [remainingQuantity, setRemainingQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [actionType, setActionType] = useState(''); // 'edit' or 'delete'
  const [editForm, setEditForm] = useState({});
  const [verifiedPassword, setVerifiedPassword] = useState('');

  useEffect(() => {
    loadProducts();
    loadTransactions();
  }, [filterDate]);

  const loadProducts = async () => {
    try {
      const response = await productsAPI.getAll(filterDate);
      setProducts(response.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Gusuzuma ibicuruzwa byanze' });
    }
  };

  const loadTransactions = async () => {
    try {
      const response = await transactionsAPI.getAll(filterDate);
      setTransactions(response.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Gusuzuma ibyabaye byanze' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const product = products.find(p => p.id === parseInt(selectedProduct));
    if (!product) {
      setMessage({ type: 'error', text: 'Nyamuneka hitamo icuruzwa' });
      setLoading(false);
      return;
    }

    if (parseInt(remainingQuantity) > product.quantity) {
      setMessage({ type: 'error', text: 'Umubare wasigaye ntushobora kurenza umubare w\'ibanze' });
      setLoading(false);
      return;
    }

    try {
      await transactionsAPI.create({
        product_id: selectedProduct,
        remaining_quantity: remainingQuantity,
        date: filterDate
      });
      setMessage({ type: 'success', text: 'Ibyabaye byanditswe neza!' });
      setSelectedProduct('');
      setRemainingQuantity('');
      loadTransactions();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Kwandika ibyabaye byanze' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setActionType('edit');
    setEditForm({
      remaining_quantity: transaction.remaining_quantity,
      date: transaction.date
    });
    setShowPasswordModal(true);
  };

  const handleDelete = (transaction) => {
    setEditingTransaction(transaction);
    setActionType('delete');
    setShowPasswordModal(true);
  };

  const handlePasswordVerify = async (adminPassword) => {
    setShowPasswordModal(false);
    
    if (actionType === 'delete') {
      if (!window.confirm(`Urabyemera ko ushaka gusiba ibyabaye byi?`)) {
        setEditingTransaction(null);
        setActionType('');
        return;
      }
      try {
        await transactionsAPI.delete(editingTransaction.id, { adminPassword });
        setMessage({ type: 'success', text: 'Ibyabaye byasibwe neza!' });
        setEditingTransaction(null);
        setActionType('');
        loadTransactions();
      } catch (err) {
        setMessage({ type: 'error', text: err.response?.data?.error || 'Gusiba ibyabaye byanze' });
        setEditingTransaction(null);
        setActionType('');
      }
    } else if (actionType === 'edit') {
      setVerifiedPassword(adminPassword);
    }
  };

  const handleSaveEdit = async () => {
    try {
      await transactionsAPI.update(editingTransaction.id, { ...editForm, adminPassword: verifiedPassword });
      setMessage({ type: 'success', text: 'Ibyabaye byahinduwe neza!' });
      setEditingTransaction(null);
      setEditForm({});
      setVerifiedPassword('');
      setActionType('');
      loadTransactions();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Guhindura ibyabaye byanze' });
    }
  };

  const totalSold = transactions.reduce((sum, t) => sum + parseInt(t.sold_quantity || 0), 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + parseFloat(t.revenue || 0), 0);

  return (
    <div>
      <h1 style={{ marginBottom: '24px', color: 'white' }}>Iherezo ry'umunsi - Ongeramo Ibisigaye</h1>
      
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Andika Ibisigaye</h2>
        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group">
              <label>Hitamo Itariki</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Icuruzwa</label>
              <select
                value={selectedProduct}
                onChange={(e) => {
                  setSelectedProduct(e.target.value);
                  const product = products.find(p => p.id === parseInt(e.target.value));
                  if (product) {
                    setRemainingQuantity(product.quantity);
                  }
                }}
                required
              >
                <option value="">Hitamo icuruzwa</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} (Ibanze: {product.quantity}, Igiciro: {parseFloat(product.unit_price).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>
          {selectedProduct && (
            <div className="form-group">
              <label>Umubare wasigaye</label>
              <input
                type="number"
                value={remainingQuantity}
                onChange={(e) => setRemainingQuantity(e.target.value)}
                required
                min="0"
                max={products.find(p => p.id === parseInt(selectedProduct))?.quantity || 0}
                placeholder="Injiza umubare wasigaye"
              />
              <small style={{ color: '#6b7280', marginTop: '4px', display: 'block' }}>
                Umubare w'ibanze: {products.find(p => p.id === parseInt(selectedProduct))?.quantity || 0}
              </small>
            </div>
          )}
          {selectedProduct && remainingQuantity && (
            <div style={{ marginBottom: '20px', padding: '12px', background: '#f3f4f6', borderRadius: '8px' }}>
              <strong>Byagurishwe: </strong>
              {products.find(p => p.id === parseInt(selectedProduct))?.quantity - parseInt(remainingQuantity)} ibice
              <br />
              <strong>Amafaranga yinjiye: </strong>
              {(products.find(p => p.id === parseInt(selectedProduct))?.quantity - parseInt(remainingQuantity)) * 
               parseFloat(products.find(p => p.id === parseInt(selectedProduct))?.unit_price || 0)} 
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading || products.length === 0}>
            {loading ? 'Buri kwandika...' : 'Andika Ibyabaye'}
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Incamake y'ibicuruzwa by'uyu munsi</h2>
          <div>
            <label style={{ marginRight: '10px' }}>Suzuma ku tariki:</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{ width: 'auto', padding: '8px' }}
            />
          </div>
        </div>

        {transactions.length === 0 ? (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '40px' }}>
            Nta byabaye byanditswe ku tariki iyi
          </p>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Umubare wose w'ibyagurishwe</h3>
                <div className="value">{totalSold}</div>
              </div>
              <div className="stat-card">
                <h3>Amafaranga yose yinjiye</h3>
                <div className="value">{totalRevenue.toLocaleString()}</div>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Izina ry'icuruzwa</th>
                  <th>Umubare w'ibanze</th>
                  <th>Wasigaye</th>
                  <th>Byagurishwe</th>
                  <th>Igiciro cy'umwe</th>
                  <th>Amafaranga yinjiye</th>
                  <th>Itariki</th>
                  <th>Byashyizweho na</th>
                  <th>Ibyakozwe</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.product_name}</td>
                    <td>{transaction.initial_quantity}</td>
                    <td>{transaction.remaining_quantity}</td>
                    <td style={{ color: '#10b981', fontWeight: '600' }}>{transaction.sold_quantity}</td>
                    <td>{parseFloat(transaction.unit_price).toLocaleString()}</td>
                    <td style={{ color: '#059669', fontWeight: '600' }}>
                      {parseFloat(transaction.revenue).toLocaleString()}
                    </td>
                    <td>{transaction.date}</td>
                    <td>{transaction.entered_by_name || 'N/A'}</td>
                    <td>
                      <button
                        onClick={() => handleEdit(transaction)}
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', marginRight: '8px', fontSize: '14px' }}
                      >
                        Guhindura
                      </button>
                      <button
                        onClick={() => handleDelete(transaction)}
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                      >
                        Gusiba
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <PasswordModal
          onVerify={handlePasswordVerify}
          onCancel={() => {
            setShowPasswordModal(false);
            setEditingTransaction(null);
            setActionType('');
          }}
          message={actionType === 'delete' ? 'Injiza ijambobanga ry\'umuyobozi kugira ngo usibe' : 'Injiza ijambobanga ry\'umuyobozi kugira ngo uhindure'}
        />
      )}

      {/* Edit Modal */}
      {editingTransaction && !showPasswordModal && actionType === 'edit' && (
        <div className="modal" onClick={() => {
          setEditingTransaction(null);
          setActionType('');
          setVerifiedPassword('');
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Guhindura Ibyabaye</h2>
              <button className="close-btn" onClick={() => {
                setEditingTransaction(null);
                setActionType('');
                setVerifiedPassword('');
              }}>×</button>
            </div>
            <div className="form-group">
              <label>Umubare wasigaye</label>
              <input
                type="number"
                value={editForm.remaining_quantity}
                onChange={(e) => setEditForm({ ...editForm, remaining_quantity: e.target.value })}
                required
                min="0"
                max={editingTransaction.initial_quantity}
              />
              <small style={{ color: '#6b7280', marginTop: '4px', display: 'block' }}>
                Umubare w'ibanze: {editingTransaction.initial_quantity}
              </small>
            </div>
            <div className="form-group">
              <label>Itariki</label>
              <input
                type="date"
                value={editForm.date}
                onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={() => {
                setEditingTransaction(null);
                setActionType('');
                setVerifiedPassword('');
              }}>
                Kureka
              </button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>
                Bika Ihindurwa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EndOfDay;


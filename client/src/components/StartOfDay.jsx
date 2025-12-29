import React, { useState, useEffect } from 'react';
import { productsAPI, productsAdminAPI } from '../utils/api';
import PasswordModal from './PasswordModal';

function StartOfDay() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unit_price: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [actionType, setActionType] = useState(''); // 'edit' or 'delete'
  const [editForm, setEditForm] = useState({});
  const [verifiedPassword, setVerifiedPassword] = useState('');

  useEffect(() => {
    loadProducts();
  }, [filterDate]);

  const loadProducts = async () => {
    try {
      const response = await productsAPI.getAll(filterDate);
      setProducts(response.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Gusuzuma ibicuruzwa byanze' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await productsAPI.create(formData);
      setMessage({ type: 'success', text: 'Icuruzwa cyongeweho neza!' });
      setFormData({
        name: '',
        quantity: '',
        unit_price: '',
        date: new Date().toISOString().split('T')[0]
      });
      loadProducts();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Kongeramo icuruzwa byanze' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setActionType('edit');
    setEditForm({
      name: product.name,
      quantity: product.quantity,
      unit_price: product.unit_price,
      date: product.date
    });
    setShowPasswordModal(true);
  };

  const handleDelete = (product) => {
    setEditingProduct(product);
    setActionType('delete');
    setShowPasswordModal(true);
  };

  const handlePasswordVerify = async (adminPassword) => {
    setShowPasswordModal(false);
    
    if (actionType === 'delete') {
      if (!window.confirm(`Urabyemera ko ushaka gusiba "${editingProduct.name}"?`)) {
        setEditingProduct(null);
        setActionType('');
        return;
      }
      try {
        await productsAdminAPI.delete(editingProduct.id, { adminPassword });
        setMessage({ type: 'success', text: 'Icuruzwa cyasibwe neza!' });
        setEditingProduct(null);
        setActionType('');
        loadProducts();
      } catch (err) {
        setMessage({ type: 'error', text: err.response?.data?.error || 'Gusiba icuruzwa byanze' });
        setEditingProduct(null);
        setActionType('');
      }
    } else if (actionType === 'edit') {
      // Store password for the update call
      setVerifiedPassword(adminPassword);
      // Edit form will be shown
    }
  };

  const handleSaveEdit = async () => {
    try {
      await productsAdminAPI.update(editingProduct.id, { ...editForm, adminPassword: verifiedPassword });
      setMessage({ type: 'success', text: 'Icuruzwa cyahinduwe neza!' });
      setEditingProduct(null);
      setEditForm({});
      setVerifiedPassword('');
      setActionType('');
      loadProducts();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Guhindura icuruzwa byanze' });
    }
  };

  const totalValue = products.reduce((sum, p) => sum + parseFloat(p.total_price || 0), 0);

  return (
    <div>
      <h1 style={{ marginBottom: '24px', color: 'white' }}>Itangiriro ry'umunsi - Ongeramo Ibicuruzwa</h1>
      
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Ongeramo Icuruzwa Gishya</h2>
        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Izina ry'icuruzwa</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Urugero: Donut"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label>Umubare</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                min="1"
                placeholder="Urugero: 100"
              />
            </div>
            <div className="form-group">
              <label>Igiciro cy'umwe</label>
              <input
                type="number"
                step="0.01"
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                required
                min="0"
                placeholder="Urugero: 500"
              />
            </div>
            <div className="form-group">
              <label>Itariki</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </div>
          {formData.quantity && formData.unit_price && (
            <div style={{ marginBottom: '20px', padding: '12px', background: '#f3f4f6', borderRadius: '8px' }}>
              <strong>Igiciro cyose: </strong>
              {(parseFloat(formData.quantity) * parseFloat(formData.unit_price)).toLocaleString()}
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Buri kongeramo...' : 'Ongeramo Icuruzwa'}
          </button>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Ibiribwa by'uyu munsi</h2>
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
        
        {products.length === 0 ? (
          <p style={{ color: '#6b7280', textAlign: 'center', padding: '40px' }}>
            Nta bicuruzwa byongewe ku tariki iyi
          </p>
        ) : (
          <>
            <div style={{ marginBottom: '20px', padding: '16px', background: '#f0f9ff', borderRadius: '8px' }}>
              <strong>Agaciro kose k'ibicuruzwa: </strong>
              <span style={{ fontSize: '24px', fontWeight: '700', color: '#667eea' }}>
                {totalValue.toLocaleString()}
              </span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Izina ry'icuruzwa</th>
                  <th>Umubare</th>
                  <th>Igiciro cy'umwe</th>
                  <th>Igiciro cyose</th>
                  <th>Itariki</th>
                  <th>Byashyizweho na</th>
                  <th>Ibyakozwe</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.quantity}</td>
                    <td>{parseFloat(product.unit_price).toLocaleString()}</td>
                    <td>{parseFloat(product.total_price).toLocaleString()}</td>
                    <td>{product.date}</td>
                    <td>{product.created_by_name || 'N/A'}</td>
                    <td>
                      <button
                        onClick={() => handleEdit(product)}
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', marginRight: '8px', fontSize: '14px' }}
                      >
                        Guhindura
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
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
            setEditingProduct(null);
            setActionType('');
          }}
          message={actionType === 'delete' ? 'Injiza ijambobanga ry\'umuyobozi kugira ngo usibe' : 'Injiza ijambobanga ry\'umuyobozi kugira ngo uhindure'}
        />
      )}

      {/* Edit Modal */}
      {editingProduct && !showPasswordModal && actionType === 'edit' && (
        <div className="modal" onClick={() => {
          setEditingProduct(null);
          setActionType('');
          setVerifiedPassword('');
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Guhindura Icuruzwa</h2>
              <button className="close-btn" onClick={() => {
                setEditingProduct(null);
                setActionType('');
                setVerifiedPassword('');
              }}>×</button>
            </div>
            <div className="form-group">
              <label>Izina ry'icuruzwa</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Umubare</label>
              <input
                type="number"
                value={editForm.quantity}
                onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                required
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Igiciro cy'umwe</label>
              <input
                type="number"
                step="0.01"
                value={editForm.unit_price}
                onChange={(e) => setEditForm({ ...editForm, unit_price: e.target.value })}
                required
                min="0"
              />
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
                setEditingProduct(null);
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

export default StartOfDay;


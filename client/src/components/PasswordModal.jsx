import React, { useState } from 'react';
import { authAPI } from '../utils/api';

function PasswordModal({ onVerify, onCancel, message = 'Injiza ijambobanga ry\'umuyobozi kugira ngo ukomeze' }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!password) {
      setError('Nyamuneka injiza ijambobanga');
      return;
    }

    setLoading(true);
    try {
      await authAPI.verifyAdmin(password);
      onVerify(password);
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.error || 'Ijambobanga ry\'umuyobozi ntabwo ari ryo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Gukomeza Umuyobozi</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}
          <div className="form-group">
            <label>{message}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Injiza ijambobanga ry'umuyobozi"
              autoFocus
              disabled={loading}
            />
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Kureka
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Buri gukomeza...' : 'Emeza'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PasswordModal;


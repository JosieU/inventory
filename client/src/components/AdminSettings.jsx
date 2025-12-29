import React, { useState, useEffect } from 'react';
import { authAPI, adminAPI } from '../utils/api';
import PasswordModal from './PasswordModal';

function AdminSettings({ currentUser }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [verifiedPassword, setVerifiedPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmLoginPassword, setConfirmLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [showLoginCredentialsModal, setShowLoginCredentialsModal] = useState(false);

  useEffect(() => {
    // Require password verification when accessing Admin tab
    setShowPasswordModal(true);
  }, []);

  useEffect(() => {
    // Load current login credentials when authorized
    if (isAuthorized) {
      loadLoginCredentials();
    }
  }, [isAuthorized]);

  const loadLoginCredentials = async () => {
    try {
      const response = await adminAPI.getLoginCredentials();
      setLoginUsername(response.data.username);
    } catch (err) {
      console.error('Failed to load login credentials:', err);
    }
  };

  const handleInitialAccessVerify = async (adminPassword) => {
    try {
      await authAPI.verifyAdmin(adminPassword);
      setShowPasswordModal(false);
      setVerifiedPassword(adminPassword);
      setIsAuthorized(true);
    } catch (err) {
      // Error is handled by PasswordModal
    }
  };

  const handleUpdateAdminPassword = () => {
    setNewPassword('');
    setConfirmPassword('');
    setShowAdminPasswordModal(true);
  };

  const handleSaveAdminPassword = async () => {
      if (!newPassword || newPassword.length < 4) {
        setMessage({ type: 'error', text: 'Ijambobanga kigomba kuba gifite byibuze inyuguti 4' });
        return;
      }

      if (newPassword !== confirmPassword) {
        setMessage({ type: 'error', text: 'Ijambobanga ntabwo bihuye' });
        return;
      }

    setLoading(true);
    try {
      await adminAPI.changePassword(newPassword, verifiedPassword);
      setMessage({ type: 'success', text: 'Ijambobanga ry\'umuyobozi ryahinduwe neza!' });
      setNewPassword('');
      setConfirmPassword('');
      setShowAdminPasswordModal(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Guhindura ijambobanga ry\'umuyobozi byanze' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLoginCredentials = () => {
    setLoginPassword('');
    setConfirmLoginPassword('');
    setShowLoginCredentialsModal(true);
  };

  const handleSaveLoginCredentials = async () => {
    if (!loginUsername) {
      setMessage({ type: 'error', text: 'Izina ry\'umukoresha rirakenewe' });
      return;
    }

    if (!loginPassword || loginPassword.length < 4) {
      setMessage({ type: 'error', text: 'Ijambobanga rirakenewe kandi kigomba kuba gifite byibuze inyuguti 4' });
      return;
    }

    if (loginPassword !== confirmLoginPassword) {
      setMessage({ type: 'error', text: 'Ijambobanga ntabwo bihuye' });
      return;
    }

    setLoginLoading(true);
    try {
      await adminAPI.updateLoginCredentials(
        loginUsername, 
        loginPassword, 
        verifiedPassword
      );
      setMessage({ type: 'success', text: 'Ibyo kwinjira byahinduwe neza! Uzakenera kwinjira nanone ukoresheje ibyo kwinjira bishya.' });
      setLoginPassword('');
      setConfirmLoginPassword('');
      setShowLoginCredentialsModal(false);
      // Log out the user after 2 seconds
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Guhindura ibyo kwinjira byanze' });
    } finally {
      setLoginLoading(false);
    }
  };

  // Show password verification first
  if (!isAuthorized) {
    return (
      <div>
        <h1 style={{ marginBottom: '24px', color: 'white' }}>Kwinjira k'Umuyobozi</h1>
        {showPasswordModal && (
          <PasswordModal
            onVerify={handleInitialAccessVerify}
            onCancel={() => {
              setShowPasswordModal(false);
              // Allow user to navigate away by not blocking
            }}
            message="Injiza ijambobanga ry'umuyobozi kugira ngo winjire mu gice cy'umuyobozi"
          />
        )}
        {!showPasswordModal && (
          <div className="card">
            <p style={{ color: '#6b7280', marginBottom: '20px' }}>
              Ijambobanga ry'umuyobozi rirakenewe kugira ngo winjire mu gice giki.
            </p>
            <button 
              className="btn btn-primary" 
              onClick={() => setShowPasswordModal(true)}
            >
              Injiza Ijambobanga ry'Umuyobozi
            </button>
          </div>
        )}
        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '20px' }}>
            {message.text}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: '24px', color: 'white' }}>Igenamiterere y'Umuyobozi</h1>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '20px' }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Admin Password Card */}
        <div className="card">
          <h3 style={{ marginBottom: '12px' }}>Ijambobanga ry'Umuyobozi</h3>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
            Ijambobanga gikoreshwa kugira ngo winjire mu gice cy'umuyobozi no guhindura
          </p>
          <div style={{ marginBottom: '16px' }}>
            <strong style={{ color: '#374151' }}>Imiterere:</strong>
            <span style={{ marginLeft: '8px', color: '#6b7280' }}>Gishyizweho</span>
          </div>
          <button 
            onClick={handleUpdateAdminPassword} 
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Hindura Ijambobanga ry'Umuyobozi
          </button>
        </div>

        {/* Login Credentials Card */}
        <div className="card">
          <h3 style={{ marginBottom: '12px' }}>Ibyo Kwinjira</h3>
          <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
            Izina ry'umukoresha n'ijambobanga abantu bose bakoresha kugira ngo binjire
          </p>
          <div style={{ marginBottom: '16px' }}>
            <strong style={{ color: '#374151' }}>Izina ry'umukoresha rya none:</strong>
            <span style={{ marginLeft: '8px', color: '#6b7280' }}>{loginUsername || 'Buri gushakisha...'}</span>
          </div>
          <button 
            onClick={handleUpdateLoginCredentials} 
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Hindura Ibyo Kwinjira
          </button>
        </div>
      </div>

      {/* Admin Password Update Modal */}
      {showAdminPasswordModal && (
        <div className="modal" onClick={() => setShowAdminPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hindura Ijambobanga ry'Umuyobozi</h2>
              <button className="close-btn" onClick={() => setShowAdminPasswordModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Ijambobanga Rishya ry'Umuyobozi</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Injiza ijambobanga rishya ry'umuyobozi (byibuze inyuguti 4)"
                minLength="4"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Emeza Ijambobanga Rishya ry'Umuyobozi</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Emeza ijambobanga rishya ry'umuyobozi"
                minLength="4"
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={() => {
                setShowAdminPasswordModal(false);
                setNewPassword('');
                setConfirmPassword('');
              }}>
                Kureka
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveAdminPassword}
                disabled={loading || !newPassword || !confirmPassword}
              >
                {loading ? 'Buri guhindura...' : 'Hindura'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Credentials Update Modal */}
      {showLoginCredentialsModal && (
        <div className="modal" onClick={() => setShowLoginCredentialsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hindura Ibyo Kwinjira</h2>
              <button className="close-btn" onClick={() => setShowLoginCredentialsModal(false)}>×</button>
            </div>
            <div className="form-group">
              <label>Izina ry'umukoresha</label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Injiza izina rishya ry'umukoresha"
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Ijambobanga Rishya</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Injiza ijambobanga rishya (byibuze inyuguti 4)"
                minLength="4"
                required
              />
            </div>
            <div className="form-group">
              <label>Emeza Ijambobanga Rishya</label>
              <input
                type="password"
                value={confirmLoginPassword}
                onChange={(e) => setConfirmLoginPassword(e.target.value)}
                placeholder="Emeza ijambobanga rishya"
                minLength="4"
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={() => {
                setShowLoginCredentialsModal(false);
                setLoginPassword('');
                setConfirmLoginPassword('');
              }}>
                Kureka
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleSaveLoginCredentials}
                disabled={loginLoading || !loginUsername || !loginPassword || !confirmLoginPassword}
              >
                {loginLoading ? 'Buri guhindura...' : 'Hindura'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSettings;

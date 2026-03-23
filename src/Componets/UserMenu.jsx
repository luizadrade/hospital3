import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, ChevronDown } from 'lucide-react';

export default function UserMenu() {
  const [user, setUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Busca o usuário logado
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          padding: '8px 16px',
          borderRadius: '12px',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
      >
        <div style={{
          width: '32px',
          height: '32px',
          backgroundColor: '#1e3a8a',
          color: '#fff',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <User size={18} />
        </div>
        <div style={{ textAlign: 'left', display: 'none', lg: 'block' }}>
          <div style={{ fontSize: '12px', fontWeight: '800', color: '#1e293b', lineHeight: '1' }}>
            {user.email.split('@')[0].toUpperCase()}
          </div>
          <div style={{ fontSize: '10px', color: '#94a3b8' }}>Administrador</div>
        </div>
        <ChevronDown size={14} color="#94a3b8" />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '50px',
          right: '0',
          backgroundColor: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
          width: '200px',
          zIndex: 100,
          padding: '8px'
        }}>
          <div style={{ padding: '12px', borderBottom: '1px solid #f1f5f9', marginBottom: '8px' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Sessão atual</div>
            <div style={{ fontSize: '13px', color: '#1e293b', wordBreak: 'break-all' }}>{user.email}</div>
          </div>
          
          <button 
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#ef4444',
              cursor: 'pointer',
              fontWeight: '600',
              borderRadius: '8px',
              textAlign: 'left'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#fef2f2'}
            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            <LogOut size={16} /> Sair do Sistema
          </button>
        </div>
      )}
    </div>
  );
}
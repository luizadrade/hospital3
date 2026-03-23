import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, LogIn, UserPlus } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({ email, password: senha });
        if (error) throw error;
        alert('Conta criada! Verifique seu e-mail para confirmar.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        navigate('/'); // Vai para a Dashboard após logar
      }
    } catch (error) {
      alert('Erro na autenticação: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    container: { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' },
    card: { backgroundColor: '#fff', padding: '48px', borderRadius: '32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px', textAlign: 'center' },
    logo: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', fontSize: '28px', fontWeight: '900', color: '#1e3a8a', marginBottom: '32px' },
    input: { width: '100%', padding: '16px', borderRadius: '14px', border: '1px solid #e2e8f0', marginBottom: '16px', fontSize: '15px', boxSizing: 'border-box' },
    button: { width: '100%', padding: '16px', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '14px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '16px' },
    toggle: { marginTop: '24px', fontSize: '14px', color: '#64748b', cursor: 'pointer', border: 'none', backgroundColor: 'transparent' }
  };

  return (
    <div style={s.container}>
      <div style={s.card}>
        <div style={s.logo}>
          <Stethoscope size={32} /> A&K GESTÃO HOSPITALAR
        </div>
        
        <h2 style={{ marginBottom: '8px', color: '#1e293b', fontWeight: '800' }}>
          {isRegistering ? 'Criar nova conta' : 'Bem-vindo de volta'}
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>
          Acesse sua plataforma de gestão hospitalar
        </p>

        <form onSubmit={handleAuth}>
          <input 
            type="email" 
            placeholder="Seu e-mail" 
            style={s.input} 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
          <input 
            type="password" 
            placeholder="Sua senha" 
            style={s.input} 
            value={senha} 
            onChange={(e) => setSenha(e.target.value)} 
            required 
          />
          
          <button type="submit" style={s.button} disabled={loading}>
            {loading ? 'Processando...' : isRegistering ? <><UserPlus size={20}/> Cadastrar</> : <><LogIn size={20}/> Entrar</>}
          </button>
        </form>

        <button style={s.toggle} onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? 'Já tem conta? Faça login' : 'Não tem conta? Registre-se'}
        </button>
      </div>
    </div>
  );
}
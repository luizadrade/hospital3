import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, TrendingUp, Calendar } from 'lucide-react';

export default function ReceitaParticular() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '40px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', marginBottom: '24px', fontWeight: '600' }}>
        <ArrowLeft size={20}/> VOLTAR AO PAINEL
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
        <div style={{ backgroundColor: '#1e293b', padding: '32px', borderRadius: '24px', color: '#fff' }}>
          <p style={{ fontSize: '12px', fontWeight: '700', opacity: 0.7, textTransform: 'uppercase' }}>Total em Particular</p>
          <h2 style={{ fontSize: '42px', fontWeight: '900', margin: '12px 0' }}>R$ 1.850,00</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22c55e', fontSize: '14px', fontWeight: '700' }}>
            <TrendingUp size={18} /> +12.5% este mês
          </div>
        </div>

        <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontWeight: '800', marginBottom: '20px' }}>Últimos Recebimentos</h3>
          {[1,2,3].map(i => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontWeight: '700' }}>Consulta Particular</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>14 de Outubro, 2024</div>
              </div>
              <div style={{ fontWeight: '800', color: '#1e3a8a' }}>R$ 250,00</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
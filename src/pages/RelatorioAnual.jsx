import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, CreditCard, Stethoscope, 
  FileText, Bell, UserCircle, TrendingUp, 
  BarChart3, Calendar, Award, LogOut 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// Dados consolidados do ano
const dataAnual = [
  { mes: 'Jan', total: 4500 }, { mes: 'Fev', total: 5200 },
  { mes: 'Mar', total: 4800 }, { mes: 'Abr', total: 6100 },
  { mes: 'Mai', total: 5900 }, { mes: 'Jun', total: 6800 },
  { mes: 'Jul', total: 7200 }, { mes: 'Ago', total: 7100 },
  { mes: 'Set', total: 8400 }, { mes: 'Out', total: 8900 },
  { mes: 'Nov', total: 9200 }, { mes: 'Dez', total: 10500 },
];

export default function RelatorioAnual() {
  const navigate = useNavigate();

  const s = {
    wrapper: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' },
    sidebar: { width: '260px', backgroundColor: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' },
    main: { flex: 1, padding: '32px', overflowY: 'auto' },
    navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', marginBottom: '4px', fontSize: '14px', color: '#64748b' },
    navActive: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', marginBottom: '4px', fontSize: '14px', fontWeight: '600', backgroundColor: '#1e3a8a', color: '#fff' }
  };

  return (
    <div style={s.wrapper}>
      {/* Sidebar Padronizada */}
      <aside style={s.sidebar}>
        <div style={{ padding: '30px 24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '24px', fontWeight: '900', color: '#1e293b' }}>
          <Stethoscope size={28} color="#1e3a8a" /> A&K GESTÃO HOSPITALAR
        </div>
        <nav style={{ padding: '0 16px', flex: 1 }}>
          <div style={s.navItem} onClick={() => navigate('/')}><LayoutDashboard size={20} /> Visão Geral</div>
          <div style={s.navItem} onClick={() => navigate('/pacientes')}><Users size={20} /> Pacientes</div>
          <div style={s.navItem} onClick={() => navigate('/faturamento')}><CreditCard size={20} /> Faturamento</div>
          <div style={s.navActive} onClick={() => navigate('/relatorio-anual')}>
            <FileText size={20} /> Relatório Anual
          </div>
        </nav>
        <div style={{ padding: '24px', borderTop: '1px solid #f1f5f9' }}>
          <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', gap: '10px', fontWeight: '600' }}>
            <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo do Relatório */}
      <main style={s.main}>
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e293b' }}>RELATÓRIO ANUAL 2025</h1>
          <p style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase' }}>Análise de Performance e Crescimento</p>
        </header>

        {/* Cards de Resumo Anual */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
          <RelCard title="Total de Atendimentos" value="12.450" color="#1e293b" icon={<BarChart3 size={20} color="#fff"/>} detail="Crescimento de 15% vs 2023" />
          <RelCard title="Média Mensal" value="1.037" color="#86a789" icon={<Calendar size={20} color="#fff"/>} detail="Pacientes por mês" />
          <RelCard title="Taxa de Eficiência" value="98.2%" color="#e2b659" icon={<Award size={20} color="#fff"/>} detail="Satisfação dos pacientes" />
        </div>

        {/* Gráfico de Área (Evolução) */}
        <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <h3 style={{ fontWeight: '800', marginBottom: '30px', color: '#1e293b' }}>Evolução de Atendimentos (Jan - Dez)</h3>
          <div style={{ height: '400px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataAnual}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="total" stroke="#1e3a8a" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}

function RelCard({ title, value, color, icon, detail }) {
  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ backgroundColor: color, padding: '8px', borderRadius: '10px' }}>{icon}</div>
        <TrendingUp size={18} color="#22c55e" />
      </div>
      <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>{title}</p>
      <h2 style={{ fontSize: '28px', fontWeight: '900', color: '#1e293b', margin: 0 }}>{value}</h2>
      <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>{detail}</p>
    </div>
  );
}
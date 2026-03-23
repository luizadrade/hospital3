import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, CreditCard, Stethoscope, 
  FileText, Bell, TrendingUp, Clock, DollarSign, LogOut, 
  ChevronDown, User, UserCheck, Trash2 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// Dados para o gráfico (Pode ser conectado ao banco futuramente)
const dataMensal = [
  { name: 'Jan', particular: 1.6, sus: 0.5 },
  { name: 'Fev', particular: 1.9, sus: 0.6 },
  { name: 'Mar', particular: 2.3, sus: 0.8 },
  { name: 'Abr', particular: 2.6, sus: 1.0 },
  { name: 'Mai', particular: 2.4, sus: 0.9 },
  { name: 'Jun', particular: 2.7, sus: 1.7 },
  { name: 'Set', particular: 3.3, sus: 2.5 },
  { name: 'Out', particular: 3.5, sus: 2.6 },
  { name: 'Nov', particular: 3.9, sus: 3.8 },
  { name: 'Dez', particular: 4.5, sus: 2.8 },
];

export default function Dashboard() {
  const [atendimentos, setAtendimentos] = useState([]);
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ 
    medicos: 0, 
    sus: 0, 
    hoje: 0, 
    receita: 0,
    aguardando: 0 
  }); 
  const navigate = useNavigate();

  // === FUNÇÃO DE BUSCA ATUALIZADA (PARA OS CARDS FUNCIONAREM) ===
  const fetchDados = async () => {
    try {
      setLoading(true);
      
      // Define o início do dia de hoje (00:00:00) para o filtro de "Pacientes Hoje"
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      const dataInicioISO = hoje.toISOString();

      // 1. Busca Atendimentos em Aberto (Para a Fila e Card Aguardando)
      const { data: atends } = await supabase
        .from('atendimentos')
        .select('id, nivel_urgencia, status, pacientes(nome, tipo_pagamento), medicos(nome)')
        .eq('status', 'Aguardando')
        .order('id', { ascending: false });
      
      if (atends) setAtendimentos(atends);

      // 2. Busca TODOS os Atendimentos que possuem Valor (Para Receita e Contagem de Hoje)
      const { data: todosDados } = await supabase
        .from('atendimentos')
        .select('valor_consulta, created_at');

      // 3. Cálculo da Receita Total (Garante conversão de string para número)
      const totalReceita = todosDados?.reduce((acc, item) => {
        const valor = parseFloat(item.valor_consulta) || 0;
        return acc + valor;
      }, 0) || 0;

      // 4. Cálculo de Pacientes Hoje (Filtro manual por data para evitar erro de fuso)
      const totalHoje = todosDados?.filter(item => {
        const dataItem = new Date(item.created_at);
        return dataItem >= hoje;
      }).length || 0;

      // 5. Busca Médicos Ativos
      const { count: medCount } = await supabase
        .from('medicos')
        .select('*', { count: 'exact', head: true })
        .eq('ativo', true);

      // 6. Busca Pacientes SUS
      const { count: susCount } = await supabase
        .from('pacientes')
        .select('*', { count: 'exact', head: true })
        .eq('tipo_pagamento', 'SUS');

      // Atualiza o estado dos cards circulados
      setStats({
        medicos: medCount || 0,
        sus: susCount || 0,
        hoje: totalHoje,
        receita: totalReceita,
        aguardando: atends?.length || 0
      });

      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);

    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  // Funções de Interface
  const excluirDaFila = async (id) => {
    if (!window.confirm("Remover da fila?")) return;
    const { error } = await supabase.from('atendimentos').delete().eq('id', id);
    if (!error) fetchDados();
  };

  useEffect(() => {
    fetchDados();
    // Realtime: Atualiza automaticamente quando o banco mudar
    const canal = supabase.channel('db-changes').on('postgres_changes', { event: '*', schema: 'public' }, () => fetchDados()).subscribe();
    return () => supabase.removeChannel(canal);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const getUrgencyBadge = (nivel) => {
    const n = nivel?.toLowerCase() || '';
    if (n.includes('alta') || n.includes('vermelho')) return { bg: '#fef2f2', color: '#ef4444' };
    if (n.includes('moderada') || n.includes('amarelo')) return { bg: '#fffbeb', color: '#f59e0b' };
    return { bg: '#f0fdf4', color: '#22c55e' };
  };

  // Estilos (Mantidos conforme seu layout original)
  const s = {
    wrapper: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc', fontFamily: "'Inter', sans-serif" },
    sidebar: { width: '260px', backgroundColor: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' },
    main: { flex: 1, padding: '32px', overflowY: 'auto' },
    navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', marginBottom: '4px', fontSize: '14px', color: '#64748b', fontWeight: '500' },
    navActive: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', cursor: 'pointer', marginBottom: '4px', fontSize: '14px', fontWeight: '600', backgroundColor: '#1e3a8a', color: '#fff' },
    profileBtn: { display: 'flex', alignItems: 'center', gap: '10px', background: '#fff', border: '1px solid #e2e8f0', padding: '6px 14px', borderRadius: '12px', cursor: 'pointer' },
    clickableCard: { cursor: 'pointer', border: 'none', background: 'none', padding: 0, textAlign: 'left', width: '100%' }
  };

  return (
    <div style={s.wrapper}>
      {/* SIDEBAR */}
      <aside style={s.sidebar}>
        <div style={{ padding: '30px 24px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '24px', fontWeight: '900', color: '#1e293b' }}>
          <div style={{ backgroundColor: '#1e3a8a', padding: '6px', borderRadius: '8px', display: 'flex' }}><Stethoscope size={24} color="#fff" /></div>
          A&K GESTÃO HOSPITALAR
        </div>
        <nav style={{ padding: '0 16px', flex: 1 }}>
          <div style={s.navActive} onClick={() => navigate('/')}><LayoutDashboard size={20} /> Visão Geral</div>
          <div style={s.navItem} onClick={() => navigate('/pacientes')}><Users size={20} /> Pacientes</div>
          <div style={s.navItem} onClick={() => navigate('/medicos')}><Stethoscope size={20} /> Médicos</div>
          <div style={s.navItem} onClick={() => navigate('/faturamento')}><CreditCard size={20} /> Faturamento</div>
        </nav>
        <div style={{ padding: '24px', borderTop: '1px solid #f1f5f9' }}>
          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: '600' }}>
            <LogOut size={18} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main style={s.main}>
        <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e293b' }}>PAINEL DE EVOLUÇÃO</h1>
            <p style={{ color: '#94a3b8', fontSize: '12px', fontWeight: '800' }}>GESTÃO HOSPITALAR INTELIGENTE</p>
          </div>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <Bell color="#cbd5e1" size={22} cursor="pointer" />
            <div style={{ position: 'relative' }}>
              <button style={s.profileBtn} onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <div style={{ width: '32px', height: '32px', backgroundColor: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={18} color="#1e3a8a" /></div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '11px', fontWeight: '900' }}>{user?.email?.split('@')[0].toUpperCase() || 'ADMIN'}</div>
                  <div style={{ fontSize: '9px', color: '#94a3b8' }}>ADMINISTRADOR</div>
                </div>
                <ChevronDown size={14} color="#cbd5e1" />
              </button>
            </div>
          </div>
        </header>

        {/* CARDS DE ESTATÍSTICAS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '20px', marginBottom: '32px' }}>
          <Card title="Pacientes Hoje" value={loading ? "..." : stats.hoje} color="#86a789" icon={<Users color="#fff" size={20} />} />
          <div onClick={() => navigate('/fila')} style={s.clickableCard}>
             <Card title="Aguardando" value={loading ? "..." : stats.aguardando} color="#e2b659" icon={<Clock color="#fff" size={20} />} />
          </div>
          <Card title="Médicos Ativos" value={loading ? "..." : stats.medicos} color="#94637a" icon={<Stethoscope color="#fff" size={20} />} />
          <Card title="Receita Particular" value={loading ? "..." : `R$ ${stats.receita.toLocaleString('pt-BR')}`} color="#5f86a7" icon={<DollarSign color="#fff" size={20} />} />
          <Card title="Pacientes SUS" value={loading ? "..." : stats.sus} color="#1e3a8a" icon={<UserCheck color="#fff" size={20} />} />
        </div>

        {/* TABELA E GRÁFICO */}
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ backgroundColor: '#fff', padding: '28px', borderRadius: '16px', border: '1px solid #e2e8f0', flex: 2 }}>
            <h3 style={{ fontWeight: '800', marginBottom: '24px' }}>Fila de Atendimento Diária</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase', borderBottom: '2px solid #f8fafc' }}>
                  <th style={{ padding: '12px' }}>Paciente</th>
                  <th style={{ padding: '12px' }}>Urgência</th>
                  <th style={{ padding: '12px' }}>Médico Responsável</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Ação</th>
                </tr>
              </thead>
              <tbody>
                {atendimentos.map((at) => {
                  const badge = getUrgencyBadge(at.nivel_urgencia);
                  return (
                    <tr key={at.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '16px 12px', fontWeight: '700' }}>{at.pacientes?.nome}</td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{ backgroundColor: badge.bg, color: badge.color, padding: '5px 12px', borderRadius: '6px', fontSize: '11px', fontWeight: '900' }}>
                          {at.nivel_urgencia?.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px', color: '#1e3a8a', fontWeight: '600' }}>{at.medicos?.nome ? `Dr. ${at.medicos.nome}` : 'Aguardando...'}</td>
                      <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                         <Trash2 size={18} color="#ef4444" style={{ cursor: 'pointer' }} onClick={() => excluirDaFila(at.id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '28px', borderRadius: '16px', border: '1px solid #e2e8f0', flex: 1 }}>
            <h3 style={{ fontWeight: '800', marginBottom: '24px', fontSize: '14px', textAlign: 'center' }}>VOLUMETRIA MENSAL</h3>
            <div style={{ height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataMensal}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                  <Bar dataKey="particular" fill="#1e293b" radius={[4, 4, 0, 0]} barSize={6} />
                  <Bar dataKey="sus" fill="#5f86a7" radius={[4, 4, 0, 0]} barSize={6} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({ title, value, color, icon }) {
  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
      <div style={{ backgroundColor: color, height: '44px', display: 'flex', alignItems: 'center', padding: '0 20px' }}>
        <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '5px', borderRadius: '6px' }}>{icon}</div>
      </div>
      <div style={{ padding: '20px' }}>
        <p style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>{title}</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: '22px', fontWeight: '900', color: '#1e293b', margin: 0 }}>{value}</p>
          <TrendingUp size={16} color="#22c55e" />
        </div>
      </div>
    </div>
  );
}
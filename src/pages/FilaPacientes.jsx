import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(null); // Para feedback visual no botão
  const navigate = useNavigate();

  // 1. Busca lista de pacientes
  const fetchPacientes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pacientes')
        .select('*')
        .order('nome', { ascending: true });

      if (error) throw error;
      setPacientes(data || []);
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. FUNÇÃO: COLOCAR NA FILA (O comando que você precisava)
  const colocarNaFila = async (paciente) => {
    try {
      setEnviando(paciente.id); // Ativa o loading no botão específico

      const { error } = await supabase
        .from('atendimentos')
        .insert([
          { 
            paciente_id: paciente.id, 
            status: 'Aguardando',
            nivel_urgencia: 'Normal', // Padrão inicial
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;

      // Feedback de sucesso
      alert(`${paciente.nome} foi adicionado à fila com sucesso!`);
      navigate('/'); // Volta para o dashboard para ver o número atualizado

    } catch (error) {
      alert('Erro ao colocar na fila: ' + error.message);
    } finally {
      setEnviando(null);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, []);

  // Filtro de busca em tempo real
  const pacientesFiltrados = pacientes.filter(p => 
    p.nome.toLowerCase().includes(busca.toLowerCase()) || 
    p.cpf?.includes(busca)
  );

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '40px' }}>
      {/* HEADER */}
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <button 
          onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#64748b', fontWeight: '600', cursor: 'pointer', marginBottom: '20px' }}
        >
          <ArrowLeft size={18} /> VOLTAR AO PAGINA PRINCIPAL
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#1e293b', textTransform: 'uppercase' }}>
            Pesquisar Paciente
          </h1>
          
          <div style={{ position: 'relative', width: '400px' }}>
            <Search style={{ position: 'absolute', left: '15px', top: '12px', color: '#94a3b8' }} size={20} />
            <input 
              type="text"
              placeholder="Digite o nome do paciente..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              style={{ width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '14px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}
            />
          </div>
        </div>

        {/* TABELA DE PACIENTES */}
        <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#fcfcfd', borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}>
                <th style={{ padding: '16px 24px', color: '#94a3b8', fontSize: '12px', fontWeight: '800' }}>NOME DO PACIENTE</th>
                <th style={{ padding: '16px 24px', color: '#94a3b8', fontSize: '12px', fontWeight: '800' }}>LOCALIDADE</th>
                <th style={{ padding: '16px 24px', color: '#94a3b8', fontSize: '12px', fontWeight: '800', textAlign: 'right' }}>AÇÃO</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="3" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Carregando pacientes...</td></tr>
              ) : pacientesFiltrados.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '20px 24px' }}>
                    <div style={{ fontWeight: '800', color: '#1e293b' }}>{p.nome.toUpperCase()}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.email || 'Sem e-mail'}</div>
                  </td>
                  <td style={{ padding: '20px 24px', color: '#64748b', fontSize: '14px' }}>
                    {p.cidade || 'Não informada'}
                  </td>
                  <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                    <button 
                      onClick={() => colocarNaFila(p)}
                      disabled={enviando === p.id}
                      style={{ 
                        backgroundColor: '#3b82f6', 
                        color: '#fff', 
                        border: 'none', 
                        padding: '10px 20px', 
                        borderRadius: '8px', 
                        fontWeight: '700', 
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                    >
                      {enviando === p.id ? <Loader2 className="animate-spin" size={16} /> : <UserPlus size={16} />}
                      COLOCAR NA FILA
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && pacientesFiltrados.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Nenhum paciente encontrado.</div>
          )}
        </div>
      </div>
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Stethoscope, 
  Plus, X, MapPin, MoreHorizontal, Trash2 
} from 'lucide-react';

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [listaEstados, setListaEstados] = useState([]);
  const [listaCidades, setListaCidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(false);

  const initialState = { 
    nome: '', cpf: '', idade: '', genero: '', telefone: '', email: '', 
    estado: '', cidade: '', endereco: '', tipo_pagamento: '', 
    metodo_detalhado: '', nome_convenio: '', medico_id: '', nivel_urgencia: 'Normal' 
  };
  
  const [novoPaciente, setNovoPaciente] = useState(initialState);
  const navigate = useNavigate();

  // Buscar dados iniciais
  const fetchData = async () => {
    const { data, error } = await supabase
      .from('pacientes')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setPacientes(data);
  };

  const fetchMedicos = async () => {
    const { data } = await supabase
      .from('medicos')
      .select('id, nome, especialidade')
      .eq('ativo', true);
    if (data) setMedicos(data);
  };

  useEffect(() => {
    fetchData();
    fetchMedicos();
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
      .then(res => res.json()).then(data => setListaEstados(data));
  }, []);

  useEffect(() => {
    if (novoPaciente.estado) {
      fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${novoPaciente.estado}/municipios`)
        .then(res => res.json()).then(data => setListaCidades(data));
    }
  }, [novoPaciente.estado]);

  // FUNÇÃO DE EXCLUSÃO CORRIGIDA
  const excluirPacienteDefinitivo = async (id) => {
    if (!window.confirm("⚠️ Isso apagará o paciente e todos os atendimentos vinculados. Confirmar?")) return;
    
    setLoading(true);
    try {
      // 1. Deleta atendimentos primeiro para evitar erro de Foreign Key
      const { error: errAtend } = await supabase
        .from('atendimentos')
        .delete()
        .eq('paciente_id', id);
      if (errAtend) throw errAtend;

      // 2. Deleta o paciente
      const { error: errPac } = await supabase
        .from('pacientes')
        .delete()
        .eq('id', id);
      if (errPac) throw errPac;

      // 3. Atualiza a interface removendo o item do estado local
      setPacientes(prev => prev.filter(p => p.id !== id));
      alert('Paciente removido com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao excluir: Verifique as políticas de DELETE no Supabase.');
    } finally {
      setLoading(false);
    }
  };

  // FUNÇÃO DE SALVAR CORRIGIDA
  const handleSalvar = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Inserção na tabela Pacientes
      const { data: pCriado, error: errorP } = await supabase
        .from('pacientes')
        .insert([{
          nome: novoPaciente.nome,
          endereco: novoPaciente.endereco,
          cpf: novoPaciente.cpf,
          idade: parseInt(novoPaciente.idade) || 0,
          genero: novoPaciente.genero,
          telefone: novoPaciente.telefone,
          email: novoPaciente.email,
          estado: novoPaciente.estado,
          cidade: novoPaciente.cidade,
          tipo_pagamento: novoPaciente.tipo_pagamento,
          metodo_detalhado: novoPaciente.metodo_detalhado,
          nome_convenio: novoPaciente.nome_convenio
        }])
        .select().single();

      if (errorP) throw errorP;

      // Inserção na tabela Atendimentos (Removido campo inexistente tipo_pagamento)
      const { error: errorA } = await supabase
        .from('atendimentos')
        .insert([{
          paciente_id: pCriado.id,
          medico_id: novoPaciente.medico_id,
          nivel_urgencia: novoPaciente.nivel_urgencia, // Valor limpo para evitar erro de constraint
          status: 'Aguardando'
        }]);

      if (errorA) throw errorA;

      setShowModal(false);
      setNovoPaciente(initialState);
      fetchData();
      alert('Paciente cadastrado com sucesso!');
    } catch (error) {
      alert('Erro ao salvar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    wrapper: { display: 'flex', height: '100vh', backgroundColor: '#f8fafc', fontFamily: 'Inter, sans-serif' },
    sidebar: { width: '260px', backgroundColor: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' },
    main: { flex: 1, padding: '32px', overflowY: 'auto' },
    modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modalContent: { backgroundColor: '#fff', padding: '30px', borderRadius: '20px', width: '100%', maxWidth: '750px', maxHeight: '90vh', overflowY: 'auto' },
    input: { width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '15px' },
    label: { fontSize: '11px', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '5px', display: 'block' }
  };

  return (
    <div style={s.wrapper}>
      {/* SIDEBAR COM TEXTO CORRIGIDO */}
      <aside style={s.sidebar}>
        <div style={{ padding: '30px', fontSize: '24px', fontWeight: '900', color: '#1e3a8a' }}>A&K GESTÃO HOSPITALAR</div>
        <nav style={{ padding: '0 20px' }}>
          <div onClick={() => navigate('/')} style={{ padding: '12px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <LayoutDashboard size={18} /> Visão Geral
          </div>
          <div style={{ padding: '12px', backgroundColor: '#1e3a8a', color: '#fff', borderRadius: '8px', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={18} /> Pacientes
          </div>
        </nav>
      </aside>

      <main style={s.main}>
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
          <h1 style={{ fontWeight: '900', fontSize: '28px', color: '#1e293b' }}>GESTÃO DE PACIENTES</h1>
          <button onClick={() => setShowModal(true)} style={{ backgroundColor: '#1e3a8a', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} /> Novo Paciente
          </button>
        </header>

        <div style={{ backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '11px', borderBottom: '1px solid #f1f5f9' }}>
                <th style={{ padding: '20px' }}>PACIENTE</th>
                <th style={{ padding: '20px' }}>LOCALIDADE</th>
                <th style={{ padding: '20px' }}>PLANO</th>
                <th style={{ padding: '20px' }}>AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                  <td style={{ padding: '20px' }}>
                    <div style={{ fontWeight: 'bold', color: '#1e293b' }}>{p.nome}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.email}</div>
                  </td>
                  <td style={{ padding: '20px', color: '#64748b' }}><MapPin size={14} /> {p.cidade} - {p.estado}</td>
                  <td style={{ padding: '20px' }}>
                    <span style={{ backgroundColor: '#eff6ff', color: '#1e3a8a', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                      {p.tipo_pagamento}
                    </span>
                  </td>
                  <td style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', gap: '15px' }}>
                      <button onClick={() => excluirPacienteDefinitivo(p.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                        <Trash2 size={18} />
                      </button>
                      <MoreHorizontal size={20} color="#cbd5e1" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={s.modalOverlay}>
            <div style={s.modalContent}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
                <h2 style={{ margin: 0, fontWeight: '900' }}>Novo Prontuário</h2>
                <X onClick={() => setShowModal(false)} cursor="pointer" color="#94a3b8" />
              </div>
              <form onSubmit={handleSalvar}>
                <label style={s.label}>Nome Completo</label>
                <input required style={s.input} value={novoPaciente.nome} onChange={(e) => setNovoPaciente({...novoPaciente, nome: e.target.value})} />
                
                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>E-mail</label>
                    <input type="email" style={s.input} value={novoPaciente.email} onChange={(e) => setNovoPaciente({...novoPaciente, email: e.target.value})} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>WhatsApp</label>
                    <input style={s.input} value={novoPaciente.telefone} onChange={(e) => setNovoPaciente({...novoPaciente, telefone: e.target.value})} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>UF</label>
                    <select required style={s.input} value={novoPaciente.estado} onChange={(e) => setNovoPaciente({...novoPaciente, estado: e.target.value})}>
                      <option value="">Selecione...</option>
                      {listaEstados.map(uf => <option key={uf.id} value={uf.sigla}>{uf.nome}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>Cidade</label>
                    <select required style={s.input} value={novoPaciente.cidade} disabled={!novoPaciente.estado} onChange={(e) => setNovoPaciente({...novoPaciente, cidade: e.target.value})}>
                      <option value="">Selecione...</option>
                      {listaCidades.map(c => <option key={c.id} value={c.nome}>{c.nome}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>Plano</label>
                    <select required style={s.input} value={novoPaciente.tipo_pagamento} onChange={(e) => setNovoPaciente({...novoPaciente, tipo_pagamento: e.target.value})}>
                      <option value="">Selecione...</option>
                      <option value="SUS">SUS</option>
                      <option value="Particular">Particular</option>
                      <option value="Convenio">Convênio</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={s.label}>Urgência</label>
                    <select style={s.input} value={novoPaciente.nivel_urgencia} onChange={(e) => setNovoPaciente({...novoPaciente, nivel_urgencia: e.target.value})}>
                      <option value="Normal">Normal</option>
                      <option value="Moderada">Moderada</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </div>
                </div>

                <label style={s.label}>Médico Responsável</label>
                <select required style={s.input} value={novoPaciente.medico_id} onChange={(e) => setNovoPaciente({...novoPaciente, medico_id: e.target.value})}>
                  <option value="">Selecione o médico...</option>
                  {medicos.map(m => <option key={m.id} value={m.id}>{m.nome} - {m.especialidade}</option>)}
                </select>

                <button type="submit" disabled={loading} style={{ width: '100%', padding: '16px', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginTop: '10px' }}>
                  {loading ? 'Processando...' : 'Finalizar Cadastro'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
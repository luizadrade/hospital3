import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Stethoscope, Plus, X, UserCheck } from 'lucide-react';

export default function Medicos() {
  const [medicos, setMedicos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [novoMedico, setNovoMedico] = useState({ nome: '', especialidade: '', ativo: true });
  const navigate = useNavigate();

  const fetchMedicos = async () => {
    const { data } = await supabase.from('medicos').select('*').order('nome');
    if (data) setMedicos(data);
  };

  useEffect(() => { fetchMedicos(); }, []);

  const handleSalvar = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('medicos').insert([novoMedico]);
    if (!error) {
      setShowModal(false);
      setNovoMedico({ nome: '', especialidade: '', ativo: true });
      fetchMedicos();
    } else {
      alert('Erro ao salvar médico: ' + error.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
      <aside style={{ width: '260px', backgroundColor: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '30px 24px', fontSize: '24px', fontWeight: '900', color: '#1e3a8a' }}>HealthEvo</div>
        <nav style={{ padding: '0 16px', flex: 1 }}>
          <div onClick={() => navigate('/')} style={{ cursor: 'pointer', padding: '12px', color: '#64748b' }}>Visão Geral</div>
          <div onClick={() => navigate('/pacientes')} style={{ cursor: 'pointer', padding: '12px', color: '#64748b' }}>Pacientes</div>
          <div style={{ padding: '12px', backgroundColor: '#1e3a8a', color: '#fff', borderRadius: '8px', fontWeight: '600' }}>Médicos</div>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '32px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1e293b' }}>CORPO CLÍNICO</h1>
          <button onClick={() => setShowModal(true)} style={{ backgroundColor: '#1e3a8a', color: '#fff', padding: '12px 24px', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer', display: 'flex', gap: '8px' }}>
            <Plus size={20} /> Adicionar Médico
          </button>
        </header>

        <div style={{ backgroundColor: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase' }}>
                <th style={{ padding: '20px' }}>Médico</th>
                <th style={{ padding: '20px' }}>Especialidade</th>
                <th style={{ padding: '20px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {medicos.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                  <td style={{ padding: '20px', fontWeight: '700' }}>Dr(a). {m.nome}</td>
                  <td style={{ padding: '20px' }}>{m.especialidade}</td>
                  <td style={{ padding: '20px' }}>
                    <span style={{ color: m.ativo ? '#22c55e' : '#94a3b8' }}>{m.ativo ? 'Disponível' : 'Ausente'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <form onSubmit={handleSalvar} style={{ backgroundColor: '#fff', padding: '40px', borderRadius: '24px', width: '400px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3>Novo Médico</h3>
                <X onClick={() => setShowModal(false)} cursor="pointer" />
              </div>
              <input placeholder="Nome do Médico" style={{ width: '100%', padding: '12px', marginBottom: '15px' }} value={novoMedico.nome} onChange={e => setNovoMedico({...novoMedico, nome: e.target.value})} required />
              <input placeholder="Especialidade" style={{ width: '100%', padding: '12px', marginBottom: '20px' }} value={novoMedico.especialidade} onChange={e => setNovoMedico({...novoMedico, especialidade: e.target.value})} required />
              <button type="submit" style={{ width: '100%', padding: '15px', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 'bold' }}>Cadastrar</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
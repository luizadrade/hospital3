import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Importação das Páginas Reais
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Pacientes from './pages/Pacientes';
import Faturamento from './pages/Faturamento';
import RelatorioAnual from './pages/RelatorioAnual';
import Medicos from './pages/Medicos';

// NOVAS PÁGINAS (Conforme sua lógica de Dashboard)
import FilaPacientes from './pages/FilaPacientes'; 
import ReceitaParticular from './pages/ReceitaParticular';

export default function App() {
  // Controle de Autenticação (Pode ser integrado ao supabase.auth futuramente)
  const isAuthenticated = true; 

  // Estilo global para garantir que a tipografia seja a mesma em todas as telas
  const globalStyle = {
    fontFamily: "'Inter', sans-serif",
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    margin: 0,
    padding: 0
  };

  return (
    <div style={globalStyle}>
      <Router>
        <Routes>
          {/* Rota Inicial (Dashboard) */}
          <Route 
            path="/" 
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
          />

          {/* Tela de Login */}
          <Route path="/login" element={<Login />} />

          {/* Gerenciamento de Pacientes Geral */}
          <Route path="/pacientes" element={<Pacientes />} />

          {/* Rotas dos Cards Específicos (Conectados ao seu Dashboard) */}
          <Route path="/fila" element={<FilaPacientes />} />
          <Route path="/aguardando" element={<FilaPacientes />} />
          <Route path="/pacientes-hoje" element={<FilaPacientes />} />
          <Route path="/pacientes-sus" element={<FilaPacientes />} />
          
          {/* Gerenciamento de Médicos */}
          <Route path="/medicos" element={<Medicos />} />

          {/* Financeiro e Faturamento */}
          <Route path="/faturamento" element={<Faturamento />} />
          <Route path="/receita-particular" element={<ReceitaParticular />} />

          {/* Análise e Relatório Anual */}
          <Route path="/relatorio-anual" element={<RelatorioAnual />} />
          <Route path="/relatorio" element={<RelatorioAnual />} />

          {/* Rota de Fallback: Se o usuário digitar algo errado, volta para o Dashboard */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </div>
  );
}
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Garante que o Tailwind leia seus arquivos JSX
  ],
  theme: {
    extend: {
      colors: {
        'hospital-green': '#86a789',   // Cor do card de Pacientes Hoje
        'hospital-yellow': '#e2b659',  // Cor do card de Aguardando
        'hospital-blue': '#5f86a7',    // Cor do card de Receita/SUS
        'hospital-purple': '#94637a',  // Cor do card de Médicos Ativos
        'hospital-dark': '#1e293b',    // Cor da sidebar e header
        'hospital-active': '#1e3a8a',  // Cor do botão de menu ativo
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Usando a fonte Inter para um visual moderno
      },
    },
  },
  plugins: [],
}
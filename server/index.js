/**
 * Painel de Relatórios WhatsApp — Servidor Express
 * Ponto de entrada da API backend
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const userRoutes = require('./routes/users');

const { seedDatabase } = require('./utils/seed');

const app = express();
const PORT = process.env.PORT || 3002;
const CLIENT_DIST = path.join(__dirname, '..', 'client', 'dist');

app.use(helmet());

app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5174',
    'http://localhost:4174' // Vite preview
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-webhook-secret']
}));

app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API do painel de relatórios operacional 🚀' });
});

// Em produção (Coolify), o frontend já vem buildado e é servido pelo próprio Express
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ message: 'Erro interno do servidor.' });
});

app.use((req, res) => {
  res.status(404).json({ message: `Rota não encontrada: ${req.method} ${req.path}` });
});

async function iniciar() {
  await seedDatabase();

  app.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════╗');
    console.log('║   PAINEL DE RELATÓRIOS WHATSAPP — API    ║');
    console.log('╠══════════════════════════════════════════╣');
    console.log(`║  🚀 Servidor: http://localhost:${PORT}      ║`);
    console.log(`║  📁 API:      http://localhost:${PORT}/api  ║`);
    console.log('╚══════════════════════════════════════════╝');
    console.log('');
  });
}

iniciar().catch(err => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});

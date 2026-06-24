/**
 * Cria o usuário admin inicial se ainda não houver nenhum usuário cadastrado
 */

const bcrypt = require('bcryptjs');
const { findAll, insert, generateId } = require('./db');

async function seedDatabase() {
  const usuarios = findAll('users');
  if (usuarios.length > 0) return;

  const email = (process.env.ADMIN_EMAIL || 'admin@relatorio.com').toLowerCase().trim();
  const senha = process.env.ADMIN_PASSWORD || 'Admin@2026';
  const senhaHash = await bcrypt.hash(senha, 10);

  insert('users', {
    id: generateId(),
    name: 'Administrador',
    email,
    password: senhaHash,
    role: 'admin',
    active: true,
    createdAt: new Date().toISOString(),
    lastLogin: null
  });

  console.log(`👤 Usuário admin criado: ${email} / senha definida em ADMIN_PASSWORD`);
}

module.exports = { seedDatabase };

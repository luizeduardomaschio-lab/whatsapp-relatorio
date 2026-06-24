/**
 * Rotas de gestão de usuários (apenas admin)
 * GET    /api/users
 * POST   /api/users
 * PUT    /api/users/:id     (ativar/desativar, mudar role)
 * DELETE /api/users/:id
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { findAll, findOne, findById, insert, update, remove, generateId } = require('../utils/db');
const { autenticar, apenasAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(autenticar, apenasAdmin);

router.get('/', (req, res) => {
  const usuarios = findAll('users').map(({ password, ...u }) => u);
  res.json({ usuarios });
});

router.post('/', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nome, e-mail e senha são obrigatórios.' });
    }

    const emailNormalizado = email.toLowerCase().trim();
    if (findOne('users', { email: emailNormalizado })) {
      return res.status(409).json({ message: 'Já existe um usuário com esse e-mail.' });
    }

    const senhaHash = await bcrypt.hash(password, 10);

    const usuario = insert('users', {
      id: generateId(),
      name: name.trim(),
      email: emailNormalizado,
      password: senhaHash,
      role: role === 'admin' ? 'admin' : 'viewer',
      active: true,
      createdAt: new Date().toISOString(),
      lastLogin: null
    });

    const { password: _, ...usuarioSemSenha } = usuario;
    res.status(201).json({ usuario: usuarioSemSenha });
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ message: 'Erro interno ao criar usuário.' });
  }
});

router.put('/:id', async (req, res) => {
  const usuario = findById('users', req.params.id);
  if (!usuario) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }

  const { active, role, password } = req.body;
  const updates = {};

  if (typeof active === 'boolean') updates.active = active;
  if (role === 'admin' || role === 'viewer') updates.role = role;
  if (password) updates.password = await bcrypt.hash(password, 10);

  const atualizado = update('users', req.params.id, updates);
  const { password: _, ...usuarioSemSenha } = atualizado;
  res.json({ usuario: usuarioSemSenha });
});

router.delete('/:id', (req, res) => {
  if (req.usuario.id === req.params.id) {
    return res.status(400).json({ message: 'Você não pode remover sua própria conta.' });
  }

  const removido = remove('users', req.params.id);
  if (!removido) {
    return res.status(404).json({ message: 'Usuário não encontrado.' });
  }
  res.json({ message: 'Usuário removido com sucesso.' });
});

module.exports = router;

/**
 * Rotas de autenticação
 * POST /api/auth/login
 * POST /api/auth/logout
 * GET  /api/auth/me
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findOne, update } = require('../utils/db');
const { autenticar } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }

    const usuario = findOne('users', { email: email.toLowerCase().trim() });
    if (!usuario) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    if (!usuario.active) {
      return res.status(401).json({ message: 'Conta desativada. Contate o administrador.' });
    }

    const senhaCorreta = await bcrypt.compare(password, usuario.password);
    if (!senhaCorreta) {
      return res.status(401).json({ message: 'E-mail ou senha incorretos.' });
    }

    update('users', usuario.id, { lastLogin: new Date().toISOString() });

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...usuarioSemSenha } = usuario;

    res.json({
      token,
      usuario: { ...usuarioSemSenha, lastLogin: new Date().toISOString() }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ message: 'Erro interno. Tente novamente.' });
  }
});

router.post('/logout', autenticar, (req, res) => {
  res.json({ message: 'Logout realizado com sucesso.' });
});

router.get('/me', autenticar, (req, res) => {
  res.json({ usuario: req.usuario });
});

module.exports = router;

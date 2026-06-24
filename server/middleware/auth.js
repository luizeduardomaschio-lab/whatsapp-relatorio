/**
 * Middleware de autenticação JWT
 * Verifica o token e anexa os dados do usuário à requisição
 */

const jwt = require('jsonwebtoken');
const { findById } = require('../utils/db');

function autenticar(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Acesso não autorizado. Token não fornecido.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const usuario = findById('users', decoded.id);
    if (!usuario) {
      return res.status(401).json({ message: 'Usuário não encontrado.' });
    }
    if (!usuario.active) {
      return res.status(401).json({ message: 'Conta desativada. Contate o administrador.' });
    }

    const { password, ...usuarioSemSenha } = usuario;
    req.usuario = usuarioSemSenha;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Sessão expirada. Faça login novamente.' });
    }
    return res.status(401).json({ message: 'Token inválido.' });
  }
}

function apenasAdmin(req, res, next) {
  if (!req.usuario || req.usuario.role !== 'admin') {
    return res.status(403).json({ message: 'Acesso restrito. Apenas administradores.' });
  }
  next();
}

// Valida a chave secreta usada pelo n8n para enviar os relatórios (não é um usuário logado)
function autenticarWebhook(req, res, next) {
  const secret = req.headers['x-webhook-secret'];
  if (!secret || secret !== process.env.WEBHOOK_SECRET) {
    return res.status(401).json({ message: 'Chave de webhook inválida.' });
  }
  next();
}

module.exports = { autenticar, apenasAdmin, autenticarWebhook };

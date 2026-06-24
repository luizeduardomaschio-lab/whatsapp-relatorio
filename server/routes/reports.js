/**
 * Rotas de relatórios
 * GET  /api/reports          — lista (autenticado) — resumo por data, mais recente primeiro
 * GET  /api/reports/:date    — relatório completo de uma data (autenticado)
 * POST /api/reports/webhook  — recebido do n8n (protegido por chave secreta, não por login)
 */

const express = require('express');
const { findAll, findOne, upsertBy, generateId } = require('../utils/db');
const { autenticar, autenticarWebhook } = require('../middleware/auth');

const router = express.Router();

router.get('/', autenticar, (req, res) => {
  const relatorios = findAll('reports')
    .map(({ reportText, ...resumo }) => resumo)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  res.json({ relatorios });
});

router.get('/:date', autenticar, (req, res) => {
  const relatorio = findOne('reports', { date: req.params.date });
  if (!relatorio) {
    return res.status(404).json({ message: 'Relatório não encontrado para essa data.' });
  }
  res.json({ relatorio });
});

router.post('/webhook', autenticarWebhook, (req, res) => {
  try {
    const { reportText, contactCount, totalMessages, reportDate } = req.body;

    if (!reportText) {
      return res.status(400).json({ message: 'Campo reportText é obrigatório.' });
    }

    const hoje = new Date();
    const dateISO = hoje.toISOString().split('T')[0]; // usado como chave única do dia

    const relatorio = {
      id: generateId(),
      date: dateISO,
      dateDisplay: reportDate || hoje.toLocaleDateString('pt-BR'),
      contactCount: contactCount || 0,
      totalMessages: totalMessages || 0,
      reportText,
      createdAt: hoje.toISOString()
    };

    upsertBy('reports', 'date', dateISO, relatorio);

    res.status(201).json({ message: 'Relatório salvo com sucesso.', date: dateISO });
  } catch (error) {
    console.error('Erro ao salvar relatório:', error);
    res.status(500).json({ message: 'Erro interno ao salvar relatório.' });
  }
});

module.exports = router;

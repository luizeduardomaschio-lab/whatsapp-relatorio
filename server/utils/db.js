/**
 * Gerenciador de banco de dados JSON simples
 * Lê e escreve diretamente em um arquivo db.json
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'database', 'db.json');

const defaultDb = {
  users: [],
  reports: []
};

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      writeDb(defaultDb);
      return { ...defaultDb };
    }
    const content = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Erro ao ler banco de dados:', error.message);
    return { ...defaultDb };
  }
}

function writeDb(data) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Erro ao escrever no banco de dados:', error.message);
    throw error;
  }
}

function findAll(collection, filter = {}) {
  const db = readDb();
  let items = db[collection] || [];

  Object.entries(filter).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      items = items.filter(item => item[key] === value);
    }
  });

  return items;
}

function findById(collection, id) {
  const db = readDb();
  return (db[collection] || []).find(item => item.id === id) || null;
}

function findOne(collection, filter = {}) {
  const db = readDb();
  const items = db[collection] || [];
  return items.find(item =>
    Object.entries(filter).every(([key, value]) => item[key] === value)
  ) || null;
}

function insert(collection, item) {
  const db = readDb();
  if (!db[collection]) db[collection] = [];
  db[collection].push(item);
  writeDb(db);
  return item;
}

function update(collection, id, updates) {
  const db = readDb();
  const index = (db[collection] || []).findIndex(item => item.id === id);
  if (index === -1) return null;

  db[collection][index] = { ...db[collection][index], ...updates };
  writeDb(db);
  return db[collection][index];
}

function upsertBy(collection, key, value, item) {
  const db = readDb();
  if (!db[collection]) db[collection] = [];
  const index = db[collection].findIndex(r => r[key] === value);

  if (index === -1) {
    db[collection].push(item);
  } else {
    db[collection][index] = { ...db[collection][index], ...item };
  }
  writeDb(db);
  return item;
}

function remove(collection, id) {
  const db = readDb();
  const item = (db[collection] || []).find(item => item.id === id);
  if (!item) return null;

  db[collection] = db[collection].filter(i => i.id !== id);
  writeDb(db);
  return item;
}

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

module.exports = { readDb, writeDb, findAll, findById, findOne, insert, update, upsertBy, remove, generateId };

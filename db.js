const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Crear carpeta data si no existe (en tiempo de ejecución)
const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const dbPath = path.join(dataDir, 'quotes.db');
const db = new sqlite3.Database(dbPath);

// Crear tabla si no existe
db.run(`
  CREATE TABLE IF NOT EXISTS quotes (
    id TEXT PRIMARY KEY,
    project_type TEXT,
    hours REAL,
    rate REAL,
    multiplier REAL,
    total REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Funciones CRUD
const saveQuote = (quote) => {
  const id = uuidv4();
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO quotes (id, project_type, hours, rate, multiplier, total) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, quote.projectType, quote.hours, quote.rate, quote.multiplier, quote.total],
      (err) => {
        if (err) reject(err);
        else resolve({ ...quote, id });
      }
    );
  });
};

const getAllQuotes = () => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT * FROM quotes ORDER BY created_at DESC`, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const updateQuote = (id, quote) => {
  return new Promise((resolve, reject) => {
    db.run(
      `UPDATE quotes SET project_type = ?, hours = ?, rate = ?, multiplier = ?, total = ? WHERE id = ?`,
      [quote.projectType, quote.hours, quote.rate, quote.multiplier, quote.total, id],
      function(err) {
        if (err) reject(err);
        else resolve({ ...quote, id });
      }
    );
  });
};

const deleteQuote = (id) => {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM quotes WHERE id = ?`, [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

module.exports = { saveQuote, getAllQuotes, updateQuote, deleteQuote };
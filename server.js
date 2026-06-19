const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ruta para guardar cotización
app.post('/api/quotes', async (req, res) => {
  try {
    const saved = await db.saveQuote(req.body);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ruta para obtener todas las cotizaciones
app.get('/api/quotes', async (req, res) => {
  try {
    const quotes = await db.getAllQuotes();
    res.json(quotes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ruta para actualizar cotización
app.put('/api/quotes/:id', async (req, res) => {
  try {
    const updated = await db.updateQuote(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ruta para eliminar cotización
app.delete('/api/quotes/:id', async (req, res) => {
  try {
    await db.deleteQuote(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
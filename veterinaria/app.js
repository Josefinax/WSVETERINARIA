require('dotenv').config();

const express = require('express'); // Framework
const pool = require('./db');       // Acceso BD

const app = express();

// Configuración para recibir JSON
app.use(express.json());

// Puerto del servidor
const port = process.env.PORT || 3000;

const handleDbError = (res, error) => {
  console.error('Error en la base de datos:', error);
  res.status(500).json({ error: 'Error interno en el servicio' });
};

// GET 
app.get('/mascotas', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM mascotas ORDER BY idmascota DESC');
    res.status(200).json(rows);
  } catch (error) {
    handleDbError(res, error);
  }
});

// POST 
app.post('/mascotas', async (req, res) => {
  const { nombre, tipo, raza, color, peso, genero } = req.body;

  if (!nombre || !tipo || !raza || !color || !peso || !genero) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO mascotas (nombre, tipo, raza, color, peso, genero) VALUES (?, ?, ?, ?, ?, ?)',
      [nombre, tipo, raza, color, peso, genero]
    );

    const nuevoRegistro = { idmascota: result.insertId };
    res.status(201).json(nuevoRegistro);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'La mascota ya existe' });
    }
    handleDbError(res, error);
  }
});

// PUT
app.put('/mascotas/:idmascota', async (req, res) => {
  const { idmascota } = req.params;
  const { nombre, tipo, raza, color, peso, genero } = req.body;

  if (!nombre || !tipo || !raza || !color || !peso || !genero) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE mascotas SET nombre = ?, tipo = ?, raza = ?, color = ?, peso = ?, genero = ? WHERE idmascota = ?',
      [nombre, tipo, raza, color, peso, genero, idmascota]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Mascota no encontrada' });
    }

    res.status(200).json({ message: 'Mascota actualizada correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'La mascota ya existe' });
    }
    handleDbError(res, error);
  }
});

// DELETE
app.delete('/mascotas/:idmascota', async (req, res) => {
  const { idmascota } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM mascotas WHERE idmascota = ?', [idmascota]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Mascota no encontrada para eliminar' });
    }

    res.status(200).json({ message: 'Mascota eliminada correctamente' });
  } catch (error) {
    handleDbError(res, error);
  }
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});


import { Router } from 'express';
import db from '../config/db';

const router = Router();

router.get('/tipo-cambio', async (req, res) => {
  try {
    const [results]: any = await db.query(
      'SELECT * FROM tipo_cambio ORDER BY id_tipo_cambio DESC'
    );
    res.json(Array.isArray(results) ? results : []);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/tipo-cambio', async (req, res) => {
  const { tasa } = req.body;
  try {
    const [result]: any = await db.query(
      'INSERT INTO tipo_cambio (tasa) VALUES (?)',
      [Number(tasa)]
    );
    res.status(201).json({
      message: 'Tipo de cambio creado correctamente',
      id_tipo_cambio: result.insertId
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/tipo-cambio/:id', async (req, res) => {
  const { id } = req.params;
  const { tasa } = req.body;
  try {
    await db.query(
      'UPDATE tipo_cambio SET tasa = ? WHERE id_tipo_cambio = ?',
      [Number(tasa), Number(id)]
    );
    res.json({ message: 'Tipo de cambio actualizado correctamente' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/tipo-cambio/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM tipo_cambio WHERE id_tipo_cambio = ?', [Number(id)]);
    res.json({ message: 'Tipo de cambio eliminado correctamente' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

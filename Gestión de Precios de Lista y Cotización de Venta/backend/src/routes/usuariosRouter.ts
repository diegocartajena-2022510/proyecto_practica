import { usuarios_login } from "../controller/usuariosController";
import {usuario_register} from "../controller/usuariosController";
import { usuarios_update } from "../controller/usuariosController";
import { Router } from "express";
import db from "../config/db";

const router= Router();

router.post('/login',usuarios_login);
router.post('/register', usuario_register);
router.put('/actualizar-perfil', usuarios_update);

router.post('/usuarios/registrar', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim();
  const correo = String(req.body?.correo ?? '').trim();
  const pasword = String(req.body?.pasword ?? req.body?.password ?? req.body?.contrasena ?? '').trim();
  const telefono = Number(req.body?.telefono ?? 0);

  if (!nombre || !pasword || !correo || !telefono) {
    return res.status(400).json({mensaje: 'Por favor, complete todos los campos'});
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(correo)) {
    return res.status(400).json({ mensaje: 'Por favor, ingrese un correo válido' });
  }

  if (pasword.length < 6) {
    return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
  }

  try {
    const [existingRows]: any = await db.query(
      'SELECT id_usuario FROM usuario WHERE LOWER(correo) = LOWER(?) LIMIT 1',
      [correo]
    );

    if (existingRows && existingRows.length > 0) {
      return res.status(409).json({
        mensaje: 'El correo electrónico ya está registrado. Intenta con otro.'
      });
    }

    await db.query('CALL sp_usuarios_create(?, ?, ?, ?, ?)', [
      nombre,
      correo,
      pasword,
      telefono,
      'usuario'
    ]);

    return res.status(201).json({ mensaje: 'Usuario registrado con éxito' });

  } catch (error: unknown) {
    const mysqlError = error as { errno?: number; code?: string };
    if (mysqlError.errno === 1062 || mysqlError.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        mensaje: 'El correo electrónico ya está registrado. Intenta con otro.'
      });
    }

    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});


router.get('/usuarios', async (req, res) => {
  try {
    const [rows]: any = await db.query(
      'SELECT id_usuario, nombre, correo, telefono, rol FROM usuario ORDER BY id_usuario DESC'
    );
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/usuarios', async (req, res) => {
  const nombre = String(req.body?.nombre ?? '').trim();
  const correo = String(req.body?.correo ?? '').trim();
  const pasword = String(req.body?.pasword ?? req.body?.password ?? '').trim();
  const telefono = Number(req.body?.telefono ?? 0);
  const rol = String(req.body?.rol ?? 'usuario').trim();

  if (!nombre || !correo || !pasword) {
    return res.status(400).json({ error: 'Nombre, correo y contraseña obligatorios' });
  }

  try {
    await db.query('CALL sp_usuarios_create(?, ?, ?, ?, ?)', [
      nombre,
      correo,
      pasword,
      telefono,
      rol
    ]);
    res.status(201).json({ mensaje: 'Usuario creado correctamente' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/usuarios/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, pasword, password, telefono, rol } = req.body;

  try {
    const [userRows]: any = await db.query(
      'SELECT pasword, rol FROM usuario WHERE id_usuario = ?',
      [Number(id)]
    );
    const actual = Array.isArray(userRows) ? userRows[0] : null;
    const passFinal = String(pasword ?? password ?? actual?.pasword ?? '').trim();
    const rolFinal = String(rol ?? actual?.rol ?? 'usuario').trim();

    await db.query('CALL sp_usuarios_update(?, ?, ?, ?, ?, ?)', [
      Number(id),
      nombre,
      correo,
      passFinal,
      Number(telefono ?? 0),
      rolFinal
    ]);
    res.json({ mensaje: 'Usuario actualizado correctamente' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/usuarios/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM usuario WHERE id_usuario = ?', [Number(id)]);
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
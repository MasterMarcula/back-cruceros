
import pool from '../config/db.js';

export async function crearSugerencia(req, res, next) {

  try {

    const {
      nombre,
      email,
      destino,
      pais,
      mensaje,
      consentimiento
    } = req.body;

    const campos = [
      nombre,
      email,
      destino,
      pais,
      mensaje
    ];

    if (
      campos.some(
        campo =>
          typeof campo !== 'string' ||
          !campo.trim()
      )
    ) {
      return res.status(400).json({
        message: 'Completa todos los campos obligatorios.'
      });
    }

    const emailValido =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValido.test(email.trim())) {
      return res.status(400).json({
        message: 'El correo electrónico no es válido.'
      });
    }

    if (
      nombre.trim().length > 100 ||
      email.trim().length > 150 ||
      destino.trim().length > 100 ||
      pais.trim().length > 100 ||
      mensaje.trim().length > 2000
    ) {
      return res.status(400).json({
        message: 'Algún campo supera la longitud permitida.'
      });
    }

    if (mensaje.trim().length < 10) {
      return res.status(400).json({
        message: 'El mensaje debe tener al menos 10 caracteres.'
      });
    }

    if (consentimiento !== true) {
      return res.status(400).json({
        message: 'Debes aceptar el tratamiento de los datos.'
      });
    }

    const [resultado] = await pool.execute(
      `INSERT INTO sugerencias
      (
        nombre,
        email,
        destino,
        pais,
        mensaje,
        consentimiento
      )
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        nombre.trim(),
        email.trim(),
        destino.trim(),
        pais.trim(),
        mensaje.trim(),
        consentimiento
      ]
    );

    return res.status(201).json({
      message: 'Sugerencia enviada correctamente.',
      data: {
        id: resultado.insertId
      }
    });

  } catch (error) {
    next(error);
  }
}

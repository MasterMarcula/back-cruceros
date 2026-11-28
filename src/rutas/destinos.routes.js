import express from 'express';

import { validarDestino } from '../middlewares/validarDestino.js';
import { validarId } from '../middlewares/validarId.js';

import {
    obtenerDestinos,
    obtenerDestinoPorId,
    crearDestino,
    actualizarDestino,
    eliminarDestino
} from '../controladores/destinos.controller.js';

const router = express.Router();

// GET: Obtener todos los destinos
router.get('/', obtenerDestinos);

// GET: Obtener un destino por ID
router.get('/:id', validarId, obtenerDestinoPorId);

// POST: Crear un destino
router.post('/', validarDestino, crearDestino);

// PUT: Actualizar un destino
router.put('/:id', validarId, validarDestino, actualizarDestino);

// DELETE: Eliminar un destino
router.delete('/:id', validarId, eliminarDestino);

export default router;

import { Router } from 'express';

import {
  crearSugerencia
} from '../controladores/sugerencias.controller.js';

const router = Router();

router.post('/', crearSugerencia);

export default router;

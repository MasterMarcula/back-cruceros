
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { probarConexion } from './config/db.js';

import destinosRoutes from './rutas/destinos.routes.js';
import sugerenciasRoutes from './rutas/sugerencias.routes.js';

import notFound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';

dotenv.config();

const app = express();

// =====================================
// MIDDLEWARES
// =====================================


app.use(cors({
    origin: process.env.FRONTEND_URL ||
        'http://localhost:4321',
    methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE',
        'OPTIONS'
    ],
    allowedHeaders: [
        'Content-Type'
    ]
}));


app.use(express.json());

// =====================================
// RUTA PRINCIPAL
// =====================================

app.get('/', (req, res) => {
    res.json({
        mensaje: 'API Bitacora de Cruceros funcionando',
        version: '1.0.0'
    });
});

// =====================================
// RUTAS DE LA API
// =====================================

app.use('/api/v1/destinos', destinosRoutes);
app.use('/api/v1/sugerencias', sugerenciasRoutes);


// =====================================
// GESTION DE ERRORES
// =====================================

app.use(notFound);
app.use(errorHandler);

// =====================================
// INICIAR SERVIDOR
// =====================================

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    try {
        await probarConexion();

        app.listen(PORT, () => {
            console.log(`Servidor funcionando en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('No se pudo iniciar el servidor.');
        process.exit(1);
    }
};

iniciarServidor();

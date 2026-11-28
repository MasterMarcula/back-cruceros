import pool from '../config/db.js';


export const obtenerDestinos = async (req, res, next) => {
    try {

        // Parametros de busqueda
        const buscar = req.query.buscar || '';
        const region = req.query.region || '';
        const pais = req.query.pais || '';

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 12;

        // Validar paginación
        if (!Number.isInteger(page) || page < 1 ||
            !Number.isInteger(limit) || limit < 1 || limit > 100) {

            return res.status(400).json({
                success: false,
                mensaje: 'Parametros de paginación invalidos.'
            });
        }

        const offset = (page - 1) * limit;

        // Orden permitido
        const ordenes = {
            popularidad: 'd.popularidad DESC',
            nombre: 'd.nombre ASC',
            nombre_desc: 'd.nombre DESC',
            popularidad_asc: 'd.popularidad ASC'
        };

        const orden = ordenes[req.query.orden] || ordenes.popularidad;

        // Construir filtros
        let condiciones = ['d.activo = TRUE'];
        let parametros = [];

        if (buscar) {
            condiciones.push(
                '(d.nombre LIKE ? OR d.pais LIKE ? OR d.descripcion LIKE ?)'
            );

            const termino = `%${buscar}%`;

            parametros.push(termino, termino, termino);
        }

        if (region) {
            condiciones.push('r.nombre_region = ?');
            parametros.push(region);
        }

        if (pais) {
            condiciones.push('d.pais = ?');
            parametros.push(pais);
        }

        const where = condiciones.join(' AND ');

        // Obtener total de registros
        const [conteo] = await pool.execute(
            `SELECT COUNT(*) AS total
             FROM destinos d
             INNER JOIN regiones r ON d.region_id = r.id
             WHERE ${where}`,
            parametros
        );

        const total = conteo[0].total;

        // Obtener destinos paginados
        const [destinos] = await pool.execute(
            `SELECT
                d.id,
                d.nombre,
                d.pais,
                d.descripcion,
                d.imagen_url,
                d.duracion_escala_hs,
                d.popularidad,
                r.nombre_region AS region
             FROM destinos d
             INNER JOIN regiones r ON d.region_id = r.id
             WHERE ${where}
             ORDER BY ${orden}
             LIMIT ? OFFSET ?`,
            [...parametros, limit, offset]
        );

        const totalPages = Math.ceil(total / limit);

        res.json({
            data: destinos,
            paginación: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1 && totalPages > 0
            }
        });

    } catch (error) {
        next(error);
    }
};


export const obtenerDestinoPorId = async (req, res, next) => {
    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de destino invalido.'
            });
        }

        // Informacion principal
        const [destinos] = await pool.execute(
            `SELECT
                d.*,
                r.nombre_region AS region
             FROM destinos d
             INNER JOIN regiones r ON d.region_id = r.id
             WHERE d.id = ? AND d.activo = TRUE`,
            [id]
        );

        if (destinos.length === 0) {
            return res.status(404).json({
                mensaje: 'Destino no encontrado.'
            });
        }

        // Atracciones
        const [atracciones] = await pool.execute(
            `SELECT *
             FROM atracciones
             WHERE destino_id = ?`,
            [id]
        );

        // Resenas
        const [resenas] = await pool.execute(
            `SELECT *
             FROM resenas
             WHERE destino_id = ?
             ORDER BY fecha_creacion DESC`,
            [id]
        );

        // Escalas
        const [escalas] = await pool.execute(
            `SELECT
                e.id,
                e.orden_dia,
                e.hora_llegada,
                e.hora_salida,
                b.nombre AS barco
             FROM escalas e
             INNER JOIN barcos b ON e.barco_id = b.id
             WHERE e.destino_id = ?
             ORDER BY e.orden_dia`,
            [id]
        );

        res.json({
            data: {
                ...destinos[0],
                atracciones,
                resenas,
                escalas
            }
        });

    } catch (error) {
        next(error);
    }
};


export const crearDestino = async (req, res, next) => {
    try {

        const {
            nombre,
            pais,
            region_id,
            descripcion,
            imagen_url,
            duracion_escala_hs,
            popularidad
        } = req.body;

        // Validacion basica
        if (!nombre?.trim() || !pais?.trim() || !region_id) {
            return res.status(400).json({
                mensaje: 'Nombre, pais y region son obligatorios.'
            });
        }

        const regionId = Number(region_id);
        const duracion = duracion_escala_hs === undefined
            ? null : Number(duracion_escala_hs);
        const valorPopularidad = popularidad === undefined
            ? 0 : Number(popularidad);

        if (!Number.isInteger(regionId) || regionId <= 0) {
            return res.status(400).json({
                mensaje: 'La region no es valida.'
            });
        }

        if (duracion !== null &&
            (!Number.isFinite(duracion) || duracion < 0)) {
            return res.status(400).json({
                mensaje: 'La duracion debe ser un numero positivo.'
            });
        }

        if (!Number.isFinite(valorPopularidad) ||
            valorPopularidad < 0 || valorPopularidad > 100) {
            return res.status(400).json({
                mensaje: 'La popularidad debe estar entre 0 y 100.'
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO destinos
            (nombre, pais, region_id, descripcion, imagen_url,
             duracion_escala_hs, popularidad)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                nombre.trim(),
                pais.trim(),
                regionId,
                descripcion || null,
                imagen_url || null,
                duracion,
                valorPopularidad
            ]
        );

        res.status(201).json({
            mensaje: 'Destino creado correctamente.',
            id: resultado.insertId
        });

    } catch (error) {
        next(error);
    }
};


export const actualizarDestino = async (req, res, next) => {
    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de destino invalido.'
            });
        }

        const {
            nombre,
            pais,
            region_id,
            descripcion,
            imagen_url,
            duracion_escala_hs,
            popularidad
        } = req.body;

        if (!nombre?.trim() || !pais?.trim() || !region_id) {
            return res.status(400).json({
                mensaje: 'Nombre, pais y region son obligatorios.'
            });
        }

        const regionId = Number(region_id);
        const duracion = duracion_escala_hs === undefined
            ? null : Number(duracion_escala_hs);
        const valorPopularidad = popularidad === undefined
            ? 0 : Number(popularidad);

        if (!Number.isInteger(regionId) || regionId <= 0) {
            return res.status(400).json({
                mensaje: 'La region no es valida.'
            });
        }

        if (duracion !== null &&
            (!Number.isFinite(duracion) || duracion < 0)) {
            return res.status(400).json({
                mensaje: 'La duracion no es valida.'
            });
        }

        if (!Number.isFinite(valorPopularidad) ||
            valorPopularidad < 0 || valorPopularidad > 100) {
            return res.status(400).json({
                mensaje: 'La popularidad no es valida.'
            });
        }

        const [resultado] = await pool.execute(
            `UPDATE destinos SET
                nombre = ?,
                pais = ?,
                region_id = ?,
                descripcion = ?,
                imagen_url = ?,
                duracion_escala_hs = ?,
                popularidad = ?
             WHERE id = ? AND activo = TRUE`,
            [
                nombre.trim(),
                pais.trim(),
                regionId,
                descripcion || null,
                imagen_url || null,
                duracion,
                valorPopularidad,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: 'Destino no encontrado.'
            });
        }

        res.json({
            mensaje: 'Destino actualizado correctamente.'
        });

    } catch (error) {
        next(error);
    }
};

export const eliminarDestino = async (req, res, next) => {
    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de destino invalido.'
            });
        }

        const [resultado] = await pool.execute(
            `UPDATE destinos
             SET activo = FALSE
             WHERE id = ? AND activo = TRUE`,
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: 'Destino no encontrado.'
            });
        }

        res.json({
            mensaje: 'Destino desactivado correctamente.'
        });

    } catch (error) {
        next(error);
    }
};


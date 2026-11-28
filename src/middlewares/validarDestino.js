
export function validarDestino(req, res, next) {

    const {
        nombre,
        pais,
        region_id,
        descripcion,
        imagen_url,
        duracion_escala_hs,
        popularidad
    } = req.body || {};

    const errores = [];

    if (typeof nombre !== 'string' || !nombre.trim()) {
        errores.push('El nombre es obligatorio.');
    }

    if (typeof pais !== 'string' || !pais.trim()) {
        errores.push('El país es obligatorio.');
    }

    if (!Number.isInteger(region_id) || region_id <= 0) {
        errores.push('La región no es válida.');
    }

    if (typeof descripcion !== 'string' || !descripcion.trim()) {
        errores.push('La descripción es obligatoria.');
    }

    if (
        !Number.isInteger(duracion_escala_hs) ||
        duracion_escala_hs <= 0
    ) {
        errores.push('La duración debe ser un entero positivo.');
    }

    if (
        !Number.isInteger(popularidad) ||
        popularidad < 0 ||
        popularidad > 100
    ) {
        errores.push('La popularidad debe estar entre 0 y 100.');
    }

    if (
        imagen_url !== undefined &&
        imagen_url !== null &&
        imagen_url !== ''
    ) {
        try {
            if (typeof imagen_url !== 'string') {
                throw new Error();
            }

            const url = new URL(imagen_url);

            if (
                url.protocol !== 'http:' &&
                url.protocol !== 'https:'
            ) {
                errores.push('La URL de la imagen no es válida.');
            }
        } catch {
            errores.push('La URL de la imagen no es válida.');
        }
    }

    if (errores.length > 0) {
        return res.status(400).json({
            message: 'Los datos introducidos no son válidos.',
            errores
        });
    }

    req.body.nombre = nombre.trim();
    req.body.pais = pais.trim();
    req.body.descripcion = descripcion.trim();

    next();
}

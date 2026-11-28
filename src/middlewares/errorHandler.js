
export default function errorHandler(err, req, res, next) {

    if (res.headersSent) {
        return next(err);
    }

    console.error('Error del servidor:', err.code || err.type || err.name);

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'El formato JSON no es válido.'
        });
    }

    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            message: 'El registro ya existe.'
        });
    }

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({
            message: 'El registro relacionado no existe.'
        });
    }

    if (err.code === 'ER_DATA_TOO_LONG') {
        return res.status(400).json({
            message: 'Algún campo supera la longitud permitida.'
        });
    }

    const status = err.status || err.statusCode;

    if (
        Number.isInteger(status) &&
        status >= 400 &&
        status < 500
    ) {
        return res.status(status).json({
            message: 'No se pudo procesar la petición.'
        });
    }

    return res.status(500).json({
        message: 'Error interno del servidor.'
    });
}

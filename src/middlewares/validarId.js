
export function validarId(req, res, next) {

    const id = Number(req.params.id);

    if (
        !/^[1-9]\d*$/.test(req.params.id) ||
        !Number.isSafeInteger(id)
    ) {
        return res.status(400).json({
            message: 'El identificador del destino no es válido.'
        });
    }

    next();
}

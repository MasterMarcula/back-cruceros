
export default function notFound(req, res) {

    return res.status(404).json({
        message: 'La ruta solicitada no existe.'
    });

}

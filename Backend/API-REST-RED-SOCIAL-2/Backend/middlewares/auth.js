const dotenv = require("dotenv");
dotenv.config();

// Importar modulos
const jwt = require("jwt-simple");
const moment = require("moment");

// Importar clave secreta
const secret = process.env.JWT_SECRET;

// MIDDLEWARE de autenticacion
exports.auth = (req, res, next) => {

    // Comprobar si me llega la cabecera de auth
    if (!req.headers.authorization) {
        return res.status(403).send({
            status: "error",
            message: "La petición no tiene la cabecera de autenticación"
        });
    }

    // Limpiar el token: acepta "Bearer <token>" o solo "<token>"
    const token = req.headers.authorization
        .replace(/^Bearer\s+/i, '')
        .replace(/['"]+/g, '');

    // Decodificar token
    try {
        const payload = jwt.decode(token, secret);

        // Comprobar expiracion del token
        if (payload.exp <= moment().unix()) {
            return res.status(401).send({
                status: "error",
                message: "Token expirado"
            });
        }

        // Agregar datos de usuario a request
        req.user = payload;

    } catch (error) {
        return res.status(401).send({
            status: "error",
            message: "Token invalido"
        });
    }

    // Pasar a ejecucion de accion
    next();
}
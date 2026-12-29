// IMPORTAR MODULOS
const fs = require("fs");
const path = require("path");

// IMPORTAR MODELOS
const Publication = require("../models/publication");

// IMPORTAR SERVICIOS
const followService = require("../services/followService");

// ACCION DE PRUEBA
const pruebaPublication = (req, res) => {

    return res.status(200).send({
        message: "Mensaje enviado desde: controllers/publication.js"
    });

};

// GUARDAR PUBLICACION
const save = async (req, res) => {

    const params = req.body;

    if (!params.text || !params.text.trim()) {
        return res.status(400).send({
            status: "error",
            message: "Debes enviar el texto de la publicacion."
        });
    }

    try {

        let newPublication = new Publication({
            text: params.text.trim(),
            user: req.user.id
        });

        const publicationStored = await newPublication.save();

        return res.status(200).send({
            status: "success",
            message: "Publicacion guardada",
            publicationStored
        });

    } catch (error) {

        console.error("Error guardando publicacion:", error);

        return res.status(500).send({
            status: "error",
            message: "No se ha guardado la publicacion."
        });

    }

};

// SACAR UNA PUBLICACION
const detail = async (req, res) => {

    const publicationId = req.params.id;

    try {

        const publicationStored = await Publication.findById(publicationId);

        if (!publicationStored) {
            return res.status(404).send({
                status: "error",
                message: "No existe la publicacion"
            });
        }

        return res.status(200).send({
            status: "success",
            message: "Mostrar publicacion",
            publication: publicationStored
        });

    } catch (error) {

        console.error("Error obteniendo publicacion:", error);

        return res.status(404).send({
            status: "error",
            message: "No existe la publicacion"
        });

    }

};

// ELIMINAR PUBLICACION
const remove = async (req, res) => {

    const publicationId = req.params.id;

    try {

        const publicationDeleted = await Publication.findOneAndDelete({
            _id: publicationId,
            user: req.user.id
        });

        if (!publicationDeleted) {

            return res.status(404).send({
                status: "error",
                message: "Publicacion no encontrada o no tienes permiso para eliminarla"
            });

        }

        // Eliminar también la imagen asociada, si existe
        if (publicationDeleted.file) {

            const filePath = path.join(
                __dirname,
                "../uploads/publications/",
                path.basename(publicationDeleted.file)
            );

            fs.unlink(filePath, (error) => {
                if (error && error.code !== "ENOENT") {
                    console.error("Error eliminando imagen:", error);
                }
            });

        }

        return res.status(200).send({
            status: "success",
            message: "Publicacion eliminada correctamente",
            publication: publicationDeleted
        });

    } catch (error) {

        console.error("ERROR AL ELIMINAR PUBLICACION:", error);

        return res.status(500).send({
            status: "error",
            message: "Error interno al eliminar la publicacion"
        });

    }

};

// LISTAR PUBLICACIONES DE UN USUARIO
const user = async (req, res) => {

    const userId = req.params.id;

    let page = parseInt(req.params.page) || 1;

    const itemsPerPage = 5;

    try {

        const total = await Publication.countDocuments({
            user: userId
        });

        const publications = await Publication.find({
            user: userId
        })
            .sort({ created_at: -1 })
            .populate("user", "-password -__v -role -email")
            .skip((page - 1) * itemsPerPage)
            .limit(itemsPerPage);

        return res.status(200).send({
            status: "success",
            message: "Publicaciones del perfil de un usuario",
            page,
            total,
            pages: Math.ceil(total / itemsPerPage),
            publications
        });

    } catch (error) {

        console.error("Error obteniendo publicaciones:", error);

        return res.status(500).send({
            status: "error",
            message: "Error al obtener las publicaciones"
        });

    }

};

// SUBIR FICHEROS
const upload = async (req, res) => {

    const publicationId = req.params.id;

    if (!req.file) {
        return res.status(404).send({
            status: "error",
            message: "Peticion no incluye la imagen"
        });
    }

    const image = req.file.originalname;

    const imageSplit = image.split(".");
    const extension = imageSplit[imageSplit.length - 1].toLowerCase();

    if (
        extension !== "png" &&
        extension !== "jpg" &&
        extension !== "jpeg" &&
        extension !== "gif"
    ) {

        fs.unlink(req.file.path, () => {});

        return res.status(400).send({
            status: "error",
            message: "Extension del fichero invalida"
        });

    }

    try {

        const publicationUpdated = await Publication.findOneAndUpdate(
            {
                user: req.user.id,
                _id: publicationId
            },
            {
                file: req.file.filename
            },
            {
                new: true
            }
        );

        if (!publicationUpdated) {

            fs.unlink(req.file.path, () => {});

            return res.status(404).send({
                status: "error",
                message: "Publicacion no encontrada"
            });

        }

        return res.status(200).send({
            status: "success",
            publication: publicationUpdated,
            file: req.file
        });

    } catch (error) {

        console.error("Error subiendo imagen:", error);

        return res.status(500).send({
            status: "error",
            message: "Error en la subida de la imagen"
        });

    }

};

// DEVOLVER ARCHIVOS MULTIMEDIA
const media = (req, res) => {

    const file = req.params.file;

    const filePath = path.join(
        __dirname,
        "../uploads/publications/",
        path.basename(file)
    );

    fs.stat(filePath, (error, stats) => {

        if (error || !stats.isFile()) {

            return res.status(404).send({
                status: "error",
                message: "No existe la imagen"
            });

        }

        return res.sendFile(path.resolve(filePath));

    });

};

// LISTAR PUBLICACIONES DEL FEED
const feed = async (req, res) => {

    let page = parseInt(req.params.page) || 1;

    const itemsPerPage = 5;

    try {

        // Obtener usuarios que sigue el usuario conectado
        const myFollows = await followService.followUserIds(req.user.id);

        // Comprobar los usuarios seguidos
        const following = (myFollows.following || []).map(id => id.toString());

        // Añadir al propio usuario
        following.push(req.user.id.toString());

        // Evitar identificadores duplicados
        const uniqueFollowing = [...new Set(following)];

        // Filtrar publicaciones propias y de usuarios seguidos
        const filter = {
            user: {
                $in: uniqueFollowing
            }
        };

        const total = await Publication.countDocuments(filter);

        const publications = await Publication.find(filter)
            .populate("user", "-password -role -__v -email")
            .sort({ created_at: -1 })
            .skip((page - 1) * itemsPerPage)
            .limit(itemsPerPage);

        return res.status(200).send({
            status: "success",
            message: "Feed de publicaciones",
            following: uniqueFollowing,
            total,
            page,
            pages: Math.ceil(total / itemsPerPage),
            publications
        });

    } catch (error) {

        console.error("Error obteniendo feed:", error);

        return res.status(500).send({
            status: "error",
            message: "Error al obtener el feed"
        });

    }

};

// EXPORTAR ACCIONES
module.exports = {
    pruebaPublication,
    save,
    detail,
    remove,
    user,
    upload,
    media,
    feed
};
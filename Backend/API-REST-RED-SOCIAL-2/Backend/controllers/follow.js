// Importar modelo
const Follow = require("../models/follow");

// Importar servicio
const followService = require("../services/followService");

// Acciones de prueba
const pruebaFollow = (req, res) => {
    return res.status(200).send({
        message: "Mensaje enviado desde: controllers/follow.js"
    });
}

// Accion de guardar un follow (accion seguir)
const save = async (req, res) => {
    // Conseguir datos por body
    const params = req.body;

    // Sacar id del usuario identificado
    const identity = req.user;

    if (!params.followed) {
        return res.status(400).send({
            status: "error",
            message: "Falta el usuario a seguir"
        });
    }

    // No puedes seguirte a ti mismo
    if (params.followed == identity.id) {
        return res.status(400).send({
            status: "error",
            message: "No puedes seguirte a ti mismo"
        });
    }

    try {
        // Evitar seguir dos veces al mismo usuario
        const alreadyFollowing = await Follow.findOne({
            user: identity.id,
            followed: params.followed
        });

        if (alreadyFollowing) {
            return res.status(200).send({
                status: "success",
                message: "Ya sigues a este usuario",
                follow: alreadyFollowing
            });
        }

        // Crear objeto con modelo follow
        let userToFollow = new Follow({
            user: identity.id,
            followed: params.followed
        });

        // Guardar objeto en bbdd
        const followStored = await userToFollow.save();

        return res.status(200).send({
            status: "success",
            identity: req.user,
            follow: followStored
        });

    } catch (error) {
        return res.status(500).send({
            status: "error",
            message: "No se ha podido seguir al usuario"
        });
    }
}

// Accion de borrar un follow (accion dejar de seguir)
const unfollow = async (req, res) => {
    // Recoger el id del usuario identificado
    const userId = req.user.id;

    // Recoger el id del usuario que sigo y quiero dejar de seguir
    const followedId = req.params.id;

    try {
        await Follow.deleteOne({
            user: userId,
            followed: followedId
        });

        return res.status(200).send({
            status: "success",
            message: "Follow eliminado correctamente"
        });

    } catch (error) {
        return res.status(500).send({
            status: "error",
            message: "No has dejado de seguir a nadie"
        });
    }
}

// Accion listado de usuarios que cualquier usuario esta siguiendo (siguiendo)
const following = async (req, res) => {
    // Sacar el id del usuario identificado
    let userId = req.user.id;

    // Comprobar si me llega el id por parametro en url
    if (req.params.id) userId = req.params.id;

    // Comprobar si me llega la pagina, si no la pagina 1
    let page = 1;
    if (req.params.page) page = parseInt(req.params.page);

    // Usuarios por pagina que quiero mostrar
    const itemsPerPage = 5;

    try {
        const total = await Follow.countDocuments({ user: userId });

        // Find a follow, popular datos de los usuarios y paginar
        const follows = await Follow.find({ user: userId })
            .populate("user followed", "-password -role -__v -email")
            .skip((page - 1) * itemsPerPage)
            .limit(itemsPerPage);

        // Array de ids de los usuarios que sigo y que me siguen (usuario identificado)
        let followUserIds = await followService.followUserIds(req.user.id);

        return res.status(200).send({
            status: "success",
            message: "Listado de usuarios que estoy siguiendo",
            follows,
            total,
            pages: Math.ceil(total / itemsPerPage),
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers
        });

    } catch (error) {
        return res.status(500).send({
            status: "error",
            message: "Error al obtener los usuarios seguidos"
        });
    }
}

// Accion listado de usuarios que siguen a cualquier otro usuario (mis seguidores)
const followers = async (req, res) => {
    // Sacar el id del usuario identificado
    let userId = req.user.id;

    // Comprobar si me llega el id por parametro en url
    if (req.params.id) userId = req.params.id;

    // Comprobar si me llega la pagina, si no la pagina 1
    let page = 1;
    if (req.params.page) page = parseInt(req.params.page);

    // Usuarios por pagina que quiero mostrar
    const itemsPerPage = 5;

    try {
        const total = await Follow.countDocuments({ followed: userId });

        const follows = await Follow.find({ followed: userId })
            .populate("user", "-password -role -__v -email")
            .skip((page - 1) * itemsPerPage)
            .limit(itemsPerPage);

        let followUserIds = await followService.followUserIds(req.user.id);

        return res.status(200).send({
            status: "success",
            message: "Listado de usuarios que me siguen",
            follows,
            total,
            pages: Math.ceil(total / itemsPerPage),
            user_following: followUserIds.following,
            user_follow_me: followUserIds.followers
        });

    } catch (error) {
        return res.status(500).send({
            status: "error",
            message: "Error al obtener los seguidores"
        });
    }
}

// Exportar acciones
module.exports = {
    pruebaFollow,
    save,
    unfollow,
    following,
    followers
}

const express = require("express");
const router = express.Router();
const multer = require("multer");

const PublicationController = require("../controllers/publication");
const check = require("../middlewares/auth");

// CONFIGURACION DE IMAGENES
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "./uploads/publications/");
    },

    filename: (req, file, cb) => {
        cb(null, "pub-" + Date.now() + "-" + file.originalname);
    }

});

const uploads = multer({ storage });

// RUTAS DE PUBLICACIONES

router.get(
    "/prueba-publication",
    PublicationController.pruebaPublication
);

router.post(
    "/save",
    check.auth,
    PublicationController.save
);

router.get(
    "/detail/:id",
    check.auth,
    PublicationController.detail
);

// ELIMINAR PUBLICACION
router.delete(
    "/remove/:id",
    check.auth,
    PublicationController.remove
);

// PUBLICACIONES DE USUARIOS
router.get(
    "/user/:id/:page",
    check.auth,
    PublicationController.user
);

router.get(
    "/user/:id",
    check.auth,
    PublicationController.user
);

// SUBIR IMAGEN
router.post(
    "/upload/:id",
    [check.auth, uploads.single("file0")],
    PublicationController.upload
);

// MOSTRAR IMAGEN
router.get(
    "/media/:file",
    PublicationController.media
);

// FEED
router.get(
    "/feed/:page",
    check.auth,
    PublicationController.feed
);

router.get(
    "/feed",
    check.auth,
    PublicationController.feed
);

// EXPORTAR RUTAS
module.exports = router;
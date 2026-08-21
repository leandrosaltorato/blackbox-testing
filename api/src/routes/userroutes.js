const express = require("express");

const router = express.Router();

const {
    create,
    findAll,
    findById,
    update,
    remove
} = require("../controllers/usercontroller");


router.post("/cadastrar", create);
router.get("/listar", findAll);
router.get("/buscar/:id", findById);
router.put("/atualizar/:id", update);
router.delete("/excluir/:id", remove);


module.exports = router;

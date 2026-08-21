const express = require("express");

const router = express.Router();

const {
    create,
    findAll,
    returnBook,
    remove
} = require("../controllers/loancontroller");


router.post("/cadastrar", create);
router.get("/listar", findAll);
router.patch("/devolver/:id", returnBook);
router.delete("/excluir/:id", remove);


module.exports = router;

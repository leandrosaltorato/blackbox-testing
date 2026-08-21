const prisma = require("../data/prisma");

const create = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await prisma.user.create({
            data: {
                name,
                email,
            },
        });

        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: "Erro ao criar usuário." });
    }
};

const findAll = async (req, res) => {
    const users = await prisma.user.findMany();
    res.json(users);
};

const findById = async (req, res) => {
    const id = Number(req.params.id);

    const user = await prisma.user.findUnique({
        where: { id },
    });

    if (!user) {
        return res.status(404).json({ message: "Usuário não encontrado." });
    }

    res.json(user);
};

const update = async (req, res) => {
    const id = Number(req.params.id);
    const { name, email } = req.body;

    try {
        const user = await prisma.user.update({
            where: { id },
            data: {
                name,
                email,
            },
        });

        res.json(user);
    } catch (error) {
        res.status(404).json({ message: "Usuário não encontrado." });
    }
};

const remove = async (req, res) => {
    const id = Number(req.params.id);

    try {
        await prisma.user.delete({
            where: { id },
        });

        res.sendStatus(204);
    } catch (error) {
        res.status(404).json({ message: "Usuário não encontrado." });
    }
};

module.exports = {
    create,
    findAll,
    findById,
    update,
    remove,
};
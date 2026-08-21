const prisma = require("../data/prisma");

const create = async (req, res) => {
    try {
        const { title, author, quantity } = req.body;

        const book = await prisma.book.create({
            data: {
                title,
                author,
                quantity,
            },
        });

        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ message: "Erro ao criar livro." });
    }
};

const findAll = async (req, res) => {
    const books = await prisma.book.findMany();
    res.json(books);
};

const findById = async (req, res) => {
    const id = Number(req.params.id);

    const book = await prisma.book.findUnique({
        where: { id },
    });

    if (!book) {
        return res.status(404).json({ message: "Livro não encontrado." });
    }

    res.json(book);
};

const update = async (req, res) => {
    const id = Number(req.params.id);
    const { title, author, quantity } = req.body;

    try {
        const book = await prisma.book.update({
            where: { id },
            data: {
                title,
                author,
                quantity,
            },
        });

        res.json(book);
    } catch (error) {
        res.status(404).json({ message: "Livro não encontrado." });
    }
};

const remove = async (req, res) => {
    const id = Number(req.params.id);

    try {
        await prisma.book.delete({
            where: { id },
        });

        res.sendStatus(204);
    } catch (error) {
        res.status(404).json({ message: "Livro não encontrado." });
    }
};

module.exports = {
    create,
    findAll,
    findById,
    update,
    remove,
};

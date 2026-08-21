const prisma = require("../data/prisma");

const create = async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    const book = await prisma.book.findUnique({
      where: {
        id: bookId,
      },
    });

    if (!book) {
      return res.status(404).json({
        message: "Livro não encontrado",
      });
    }
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);

    const loan = await prisma.loan.create({
      data: {
        userId,
        bookId,
        dueDate,
      },
      include: {
        user: true,
        book: true,
      },
    });

    if (book.quantity > 0) {
      await prisma.book.update({
        where: {
          id: bookId,
        },
        data: {
          quantity: book.quantity - 1,
        },
      });
    }

    return res.status(201).json(loan);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Erro ao criar empréstimo",
    });
  }
};

const findAll = async (req, res) => {
  const loans = await prisma.loan.findMany({
    include: {
      user: true,
      book: true,
    },
  });

  return res.json(loans);
};

const returnBook = async (req, res) => {
  const id = Number(req.params.id);

  try {
    const loan = await prisma.loan.update({
      where: {
        id,
      },
      data: {
        returnDate: new Date(),
      },
    });

    return res.json(loan);
  } catch (error) {
    return res.status(404).json({
      message: "Empréstimo não encontrado",
    });
  }
};

const remove = async (req, res) => {
  const id = Number(req.params.id);

  try {
    await prisma.loan.delete({
      where: {
        id,
      },
    });

    return res.status(204).send();
  } catch (error) {
    return res.status(404).json({
      message: "Empréstimo não encontrado",
    });
  }
};

module.exports = {
  create,
  findAll,
  returnBook,
  remove,
};

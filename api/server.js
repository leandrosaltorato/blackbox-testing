require('dotenv').config();

const express = require('express');
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

const usersRoutes = require('./src/routes/userroutes');
const booksRoutes = require('./src/routes/bookroutes');
const loansRoutes = require('./src/routes/loanroutes');

app.use('/users', usersRoutes);
app.use('/books', booksRoutes);
app.use('/loans', loansRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
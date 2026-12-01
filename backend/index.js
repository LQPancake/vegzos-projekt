require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/books', require('./routes/books'));
app.use('/copies', require('./routes/copies'));
app.use('/loans', require('./routes/loans'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`The server is running: http://localhost:${PORT}`));
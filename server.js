/* eslint-disable no-console */

const express = require('express');
const dotEnv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mountRoutes = require('./routes');

dotEnv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cookieParser());
app.use(express.urlencoded({ limit: '1mb', extended: true }));
app.use(express.json({ limit: '1mb' }));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).send({
      status: '209',
      successcode: '209',
      message: 'Invalid JSON in request body. Use double quotes for strings, e.g. "user_name": "admin"'
    });
  }
  next(err);
});

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    return callback(null, true);
  },
  credentials: true
}));

mountRoutes(app);

app.get('/', (req, res) => {
  res.send('Lucky Draw API');
});

app.use(function (err, req, res, next) {
  res.status(500).send({
    status: 500,
    message: err.message,
    body: {}
  });
});

app.listen(PORT, () => {
  console.log(`Lucky Draw API running on port ${PORT}`);
});

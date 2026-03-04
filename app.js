var express = require('express');

var rolesRouter = require('./routes/roles');
var usersRouter = require('./routes/users');

var app = express();

// ---------- Middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ---------- Routes ----------
app.use('/api/v1/roles', rolesRouter);
app.use('/api/v1/users', usersRouter);


// ---------- 404 handler ----------
app.use(function (req, res, next) {
  res.status(404).json({ message: 'Not Found' });
});

// ---------- Error handler ----------
app.use(function (err, req, res, next) {
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
  console.log('Server is running on http://localhost:' + PORT);
});

module.exports = app;

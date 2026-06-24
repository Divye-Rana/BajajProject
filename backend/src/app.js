const express = require('express');
const cors = require('cors');
const graphRouter = require('./routes/graphRouter');

const app = express();

// Enable CORS for all origins (or you can specify specific origins)
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Routes
app.use('/bfhl', graphRouter);

// Base route for sanity check
app.get('/', (req, res) => {
  res.json({
    message: "Chitkara Full Stack Engineering Challenge API is running",
    endpoint: "POST /bfhl"
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server!" });
});

module.exports = app;

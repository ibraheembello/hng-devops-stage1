const express = require('express');
const cors = require('cors');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Endpoint 1: Root
app.get('/', (req, res) => {
  res.status(200).json({ message: "API is running" });
});

// Endpoint 2: Health check
app.get('/health', (req, res) => {
  res.status(200).json({ message: "healthy" });
});

// Endpoint 3: Personal info 
app.get('/me', (req, res) => {
  res.status(200).json({
    name: "Ibraheem Bello",
    email: "belloibrahimolawale@gmail.com", 
    github: "https://github.com/ibraheembello" 
  });
});

// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
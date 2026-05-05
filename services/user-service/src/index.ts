import express from 'express';
import { config } from 'dotenv';
import { createServer } from 'http';

config(); // Load environment variables from .env file

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Health endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Service is healthy' });
});

// Start server
const server = createServer(app);
server.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});

export default app;
import express from 'express';
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'User Service is healthy' });
});

export default router;
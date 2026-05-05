import express, { Request, Response, NextFunction } from 'express';
import { authRouter, userRouter } from './routes';
import { requestLogger, rateLimiter } from './middleware/auth';

const app = express();

// Middleware
app.use(express.json());
app.use(requestLogger());
app.use(rateLimiter());

// Routes
app.use('/auth', authRouter);
app.use('/users', userRouter);

// 404 handler
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    data: null,
    error: 'Route not found'
  });
});

// Error handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    data: null,
    error: 'Internal server error'
  });
});

export default app;
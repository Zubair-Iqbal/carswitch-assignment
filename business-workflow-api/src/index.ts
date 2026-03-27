import 'dotenv/config';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import businessRoutes from './routes/businessRoutes';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/businesses', businessRoutes);

app.use(errorHandler);

const PORT = process.env['PORT'] ? parseInt(process.env['PORT'], 10) : 3000;

const server = app.listen(PORT, () => {
  console.log(`Business Workflow API listening on port ${PORT}`);
});

export { app, server };

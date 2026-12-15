import express from 'express';
import { loadConfig } from './config';
import { buildUseCases } from './container';
import { errorHandler } from './errorHandler';
import { booksRouter } from './routes/books';

function createApp(): express.Express {
  const config = loadConfig();
  const app = express();

  app.use(express.json());
  app.get('/health', (_request, response) => response.json({ status: 'ok' }));
  app.use(booksRouter(buildUseCases(config), config.userId));
  app.use((_request, response) => response.status(404).json({ error: 'Rota nao encontrada.' }));
  app.use(errorHandler);

  return app;
}

const { port } = loadConfig();
createApp().listen(port, () => {
  console.log(`API da Minha Estante ouvindo na porta ${port}`);
});

import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';

const createInventoryRouter = (inventoryController) => {
  const router = express.Router();

  router.use(authenticateToken); 

  router.get('/stats', inventoryController.getStats);
  router.get('/', inventoryController.getAll);
  router.post('/', inventoryController.create);
  router.put('/:id', inventoryController.update);
  router.delete('/:id', inventoryController.delete);

  return router;
};

export default createInventoryRouter;

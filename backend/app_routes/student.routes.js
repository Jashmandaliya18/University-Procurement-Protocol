import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';

const createStudentRouter = (studentController) => {
  const router = express.Router();

  router.use(authenticateToken); 

  router.get('/borrowed', studentController.getAllBorrowed);
  router.post('/borrow', studentController.borrow);
  router.put('/return/:id', studentController.returnItem);

  return router;
};

export default createStudentRouter;

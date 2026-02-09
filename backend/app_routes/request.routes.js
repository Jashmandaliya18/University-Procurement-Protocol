import express from 'express';
import { authenticateToken } from '../middleware/auth.middleware.js';

const createRequestRouter = (materialRequestController) => {
  const router = express.Router();

  // Protect all routes with authentication
  router.use(authenticateToken); 

  router.post('/', materialRequestController.createRequest);
  router.get('/courses', materialRequestController.getAllCourses);
  router.get('/stats', materialRequestController.getDashboardStats);
  router.get('/pending', materialRequestController.getPendingRequests);
  router.get('/search', materialRequestController.searchRequests);
  router.get('/my-requests', materialRequestController.getMyRequests);
  router.post('/:id/review', materialRequestController.reviewRequest);
  router.post('/:id/reject', materialRequestController.rejectRequest);
  router.get('/:id', materialRequestController.getRequestById);

  return router;
};

export default createRequestRouter;

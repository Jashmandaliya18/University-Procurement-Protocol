import express from 'express';

const createAuthRouter = (authController) => {
  const router = express.Router();

  // router.post('/register', authController.register); // Public registration disabled
  router.post('/login', authController.login);

  return router;
};

export default createAuthRouter;

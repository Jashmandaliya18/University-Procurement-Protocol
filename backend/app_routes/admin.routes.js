import express from 'express';
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware.js';
import PrismaUserRepository from '../repositories/prisma/PrismaUserRepository.js';
import PrismaCourseRepository from '../repositories/prisma/PrismaCourseRepository.js';
import PrismaMaterialRequestRepository from '../repositories/prisma/PrismaMaterialRequestRepository.js';
import AdminService from '../services/AdminService.js';
import AdminController from '../app_controllers/AdminController.js';

// Dependencies
const userRepository = new PrismaUserRepository();
const courseRepository = new PrismaCourseRepository();
const requestRepository = new PrismaMaterialRequestRepository();
const adminService = new AdminService(userRepository, courseRepository, requestRepository);
const adminController = new AdminController(adminService);

const router = express.Router();

// Middleware: Authenticated AND Admin only
router.use(authenticateToken);
router.use(authorizeRole(['ADMIN'])); 

// Stats
router.get('/stats', adminController.getStats);

// Users
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Courses
router.get('/courses', adminController.getAllCourses);
router.post('/courses', adminController.createCourse);
router.put('/courses/:id', adminController.updateCourse);
router.delete('/courses/:id', adminController.deleteCourse);

// Global Requests
router.get('/requests', adminController.getAllRequests);

export default router;

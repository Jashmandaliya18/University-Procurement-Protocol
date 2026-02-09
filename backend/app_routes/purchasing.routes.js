import express from 'express';
import { authenticateToken as authenticateUser, authorizeRole } from '../middleware/auth.middleware.js';
import PrismaSupplierRepository from '../repositories/prisma/PrismaSupplierRepository.js';
import SupplierService from '../services/SupplierService.js';
import PurchasingController from '../app_controllers/PurchasingController.js';

const createPurchasingRouter = (purchasingController) => {
    const router = express.Router();
    
    router.use(authenticateUser);

    router.post('/suppliers', purchasingController.addSupplier);
    router.get('/suppliers', purchasingController.getAllSuppliers);
    router.put('/suppliers/:id', purchasingController.updateSupplier);
    router.delete('/suppliers/:id', purchasingController.deleteSupplier);
    router.post('/suppliers/:id/materials', purchasingController.addMaterialToSupplier);

    // Purchasing Workflow
    router.get('/stats', purchasingController.getDashboardStats);
    router.get('/requests', purchasingController.getRequestsToPurchase);
    router.get('/history', purchasingController.getProcessedRequests);
    router.get('/requests/:requestId/suppliers', purchasingController.getMatchingSuppliers);
    router.post('/quotations', purchasingController.createQuotation);
    router.get('/requests/:requestId/quotations', purchasingController.getQuotationsForRequest);
    router.post('/quotations/:id/select', purchasingController.selectQuotation);

    return router;
};

export default createPurchasingRouter;

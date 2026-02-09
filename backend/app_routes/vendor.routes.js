import express from 'express';
import PrismaQuotationRepository from '../repositories/prisma/PrismaQuotationRepository.js';
import PurchasingService from '../services/PurchasingService.js';
import PrismaMaterialRequestRepository from '../repositories/prisma/PrismaMaterialRequestRepository.js';
import PrismaSupplierRepository from '../repositories/prisma/PrismaSupplierRepository.js';

// Setup Dependencies independently for this router (or inject if possible, but this is cleaner for isolation)
const prismaQuotationRepository = new PrismaQuotationRepository();
const prismaMaterialRequestRepository = new PrismaMaterialRequestRepository();
const prismaSupplierRepository = new PrismaSupplierRepository();
// Fix: Correct Order (Quote, Supplier, Request, Email)
const purchasingService = new PurchasingService(prismaQuotationRepository, prismaSupplierRepository, prismaMaterialRequestRepository, null);

const router = express.Router();

router.get('/quotations/:token', async (req, res) => {
    try {
        const { token } = req.params;
        console.log(`[VendorAPI] Fetching quotation for token: ${token}`);
        const quotation = await purchasingService.getQuotationByToken(token);
        console.log(`[VendorAPI] Found: ${quotation ? quotation.id : 'null'}`);
        res.json(quotation);
    } catch (error) {
        console.error(`[VendorAPI] Error: ${error.message}`);
        res.status(404).json({ message: error.message });
    }
});

router.post('/quotations/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { items } = req.body;
        const result = await purchasingService.submitQuotation(token, items);
        res.json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;

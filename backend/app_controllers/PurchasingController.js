class PurchasingController {
    constructor(supplierService, purchasingService) {
        this.supplierService = supplierService;
        this.purchasingService = purchasingService;
    }

    addSupplier = async (req, res) => {
        try {
            const supplier = await this.supplierService.addSupplier(req.body);
            res.status(201).json(supplier);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    getAllSuppliers = async (req, res) => {
        try {
            const suppliers = await this.supplierService.getAllSuppliers();
            res.json(suppliers);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    updateSupplier = async (req, res) => {
        try {
            const { id } = req.params;
            const updated = await this.supplierService.updateSupplier(id, req.body);
            res.json(updated);
        } catch (error) {
             res.status(400).json({ message: error.message });
        }
    }

    deleteSupplier = async (req, res) => {
        try {
            const { id } = req.params;
            await this.supplierService.deleteSupplier(id);
            res.json({ message: "Supplier deleted" });
        } catch (error) {
             res.status(500).json({ message: error.message });
        }
    }

    addMaterialToSupplier = async (req, res) => {
        try {
            const { id } = req.params;
            const { materialName, unitPrice } = req.body;
            const result = await this.supplierService.addMaterialToSupplier(id, { materialName, unitPrice });
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // --- Purchasing Workflow ---

    getRequestsToPurchase = async (req, res) => {
        try {
            // Logic handled in PurchasingService
            // It might call PurchasingService which calls MaterialRequestRepo
            // But PurchasingService needs to be injected into Controller.
            // Wait, constructor only has supplierService. Need to update constructor.
            const requests = await this.purchasingService.getRequestsNeedingPurchase();
            res.json(requests);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    getProcessedRequests = async (req, res) => {
        try {
            const requests = await this.purchasingService.getProcessedRequests();
            res.json(requests);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    getMatchingSuppliers = async (req, res) => {
        try {
            const { requestId } = req.params;
            const suppliers = await this.purchasingService.getSuppliersForRequest(requestId);
            res.json(suppliers);
        } catch (error) {
           res.status(500).json({ message: error.message });
        }
    }

    createQuotation = async (req, res) => {
        try {
            const quotation = await this.purchasingService.createQuotation(req.body);
            res.status(201).json(quotation);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    getQuotationsForRequest = async (req, res) => {
        try {
            const { requestId } = req.params;
            const quotations = await this.purchasingService.getQuotationsForRequest(requestId);
            res.json(quotations);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    selectQuotation = async (req, res) => {
        try {
            const { id } = req.params;
            const { justification } = req.body;
            const result = await this.purchasingService.selectBestQuotation(id, justification);
            res.json(result);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    getDashboardStats = async (req, res) => {
        try {
            const stats = await this.purchasingService.getDashboardStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default PurchasingController;

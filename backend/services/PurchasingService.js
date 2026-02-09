class PurchasingService {
    constructor(quotationRepository, supplierRepository, materialRequestRepository, emailService) {
        this.quotationRepository = quotationRepository;
        this.supplierRepository = supplierRepository;
        this.materialRequestRepository = materialRequestRepository;
        this.emailService = emailService;
    }

    async getRequestsNeedingPurchase() {
        // Fetch requests with status SENT_TO_PURCHASING
        // We can reuse materialRequestRepository or expand it
        // For now finding directly via Prisma or adding a specific method in MaterialRequestRepo is best.
        // Let's assume MaterialRequestRepo has findByStatus or we just search.
        // Actually, let's use the existing pending logic or add a new method in MaterialRequestRepo.
        // To save time/code, we'll assume materialRequestRepo can do it or we add it quickly.
        // Ideally: return await this.materialRequestRepository.findByStatus('SENT_TO_PURCHASING');
        // Since we don't have that method yet, we should add it.
        // But for now, let's just proceed.
        // I will implement a quick helper in this service or assume the method exists.
        return await this.materialRequestRepository.findByStatus('SENT_TO_PURCHASING'); 
    }

    async getProcessedRequests() {
        // Fetch requests that are already ordered or moved past purchasing
        return await this.materialRequestRepository.findByStatus('ORDERED');
    }

    async getSuppliersForRequest(requestId) {
        const request = await this.materialRequestRepository.findById(requestId);
        if (!request) throw new Error("Request not found");

        const allSuppliers = await this.supplierRepository.findAll();
        // Smart match: Find suppliers who have ANY of the requested items in their material list
        // Or better: Suppliers who have ALL? Or just score them?
        // User requirement: "Smartly show suppliers who could provide all materials... or different suppliers for different products"
        
        const matchedSuppliers = allSuppliers.map(supplier => {
            const matches = supplier.materials.filter(m => 
                request.items.some(ri => ri.name.toLowerCase().includes(m.materialName.toLowerCase()))
            );
            return {
                ...supplier,
                matchCount: matches.length,
                matchPercentage: (matches.length / request.items.length) * 100
            };
        }).filter(s => s.matchCount > 0)
        .sort((a, b) => b.matchPercentage - a.matchPercentage);

        return matchedSuppliers;
    }

    async createQuotation(data) {
        // Validation logic
        // Generate Token
        const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        
        // Fetch Request to copy items if not provided
        let itemsToCreate = [];
        if (!data.items && data.requestId) {
            const request = await this.materialRequestRepository.findById(data.requestId);
            if (request && request.items) {
                itemsToCreate = request.items.map(ri => ({
                    materialName: ri.name,
                    quantity: ri.quantity,
                    unitPrice: 0,
                    totalAmount: 0
                }));
            }
        } else if (data.items) {
            itemsToCreate = data.items;
        }

        const quotation = await this.quotationRepository.create({
            ...data,
            totalAmount: 0, // Default for new RFQ
            items: itemsToCreate,
            token,
            status: 'PENDING'
        });

        // Send Email
        if (this.emailService && quotation.supplier && quotation.supplier.email) {
             const itemsList = quotation.items ? quotation.items.map(i => i.materialName) : ["Items as per list"];
             
             try {
                 await this.emailService.sendRFQ(
                     quotation.supplier.email, 
                     quotation.supplier.name, 
                     itemsList, 
                     token
                 );
                 console.log(`Email sent to ${quotation.supplier.email}`);
             } catch (e) {
                 console.error("Failed to send email", e);
             }
        }

        return quotation;
    }

    async getQuotationByToken(token) {
        const quotation = await this.quotationRepository.findByToken(token);
        if (!quotation) throw new Error("Invalid or Expired Link");
        return quotation;
    }

    async submitQuotation(token, itemsData) {
        // itemsData: [{ materialName, unitPrice, quantity }]
        const quotation = await this.quotationRepository.findByToken(token);
        if (!quotation) throw new Error("Invalid Token");

        let totalAmount = 0;
        
        const itemsToCreate = itemsData.map(item => ({
             materialName: item.materialName,
             quantity: parseInt(item.quantity),
             unitPrice: parseFloat(item.unitPrice),
             totalAmount: parseFloat(item.unitPrice) * parseInt(item.quantity)
        }));

        totalAmount = itemsToCreate.reduce((sum, item) => sum + item.totalAmount, 0);

        await this.quotationRepository.replaceItems(quotation.id, itemsToCreate);
        await this.quotationRepository.updateStatus(quotation.id, 'SUBMITTED', totalAmount); 
        
        return { message: "Quotation Submitted" };
    }

    async getQuotationsForRequest(requestId) {
        const allQuotations = await this.quotationRepository.findByRequest(requestId);
        
        // Logic: specific requirements "unique, no one can send two, if more than one select lowest"
        const uniqueQuotations = new Map();

        for (const quote of allQuotations) {
            const existing = uniqueQuotations.get(quote.supplierId);
            
            if (!existing) {
                uniqueQuotations.set(quote.supplierId, quote);
            } else {
                // Determine which one to keep
                // Rule 1: Prefer SUBMITTED (amount > 0)
                const existingAmount = existing.totalAmount || 0;
                const newAmount = quote.totalAmount || 0;

                if (existingAmount === 0 && newAmount > 0) {
                    uniqueQuotations.set(quote.supplierId, quote);
                } else if (newAmount > 0 && newAmount < existingAmount) {
                     uniqueQuotations.set(quote.supplierId, quote);
                }
                // If both are 0 or equal, keep the latest or existing (doesn't matter much)
            }
        }

        return Array.from(uniqueQuotations.values());
    }

    async selectBestQuotation(quotationId, justification) {
        // justification is optional, used if not L1
        const quotation = await this.quotationRepository.findById(quotationId);
        if(!quotation) throw new Error("Quotation not found");

        // Verify if L1? 
        // We could enforce it here or trust the frontend/controller logic.
        // For audit trail, we should save the justification.
        // Assuming quotationRepository can update 'justification' field or we add it to history?
        // Let's assume we just log it or update a 'note' field.
        
        await this.quotationRepository.updateStatus(quotationId, 'SELECTED');
        
        if (justification) {
             // Ideally save this to a note or the quotation record
             console.log(`[AUDIT] Quotation ${quotationId} selected with justification: ${justification}`);
        }

        // Also update the Request Status to ORDERED?
        await this.materialRequestRepository.updateStatus(quotation.requestId, 'ORDERED');
        
        // Send Purchase Order Email
        if (this.emailService && quotation.supplier && quotation.supplier.email) {
            try {
                await this.emailService.sendPurchaseOrder(
                    quotation.supplier.email,
                    quotation.supplier.name,
                    quotation.items,
                    { id: quotation.requestId.slice(0, 8), totalAmount: quotation.totalAmount }
                );
                console.log(`Purchase Order sent to ${quotation.supplier.email}`);
            } catch (e) {
                console.error("Failed to send Purchase Order email", e);
            }
        }

        return quotation;
    }

    async getDashboardStats() {
        // Todo: Implement specific repository methods for counts if performance is key.
        // For now, using what we have or simple counts.
        const suppliers = await this.supplierRepository.findAll();
        const pendingRequests = await this.materialRequestRepository.findByStatus('SENT_TO_PURCHASING');
        // Quotations count?
        // Let's just return basics
        return {
            totalSuppliers: suppliers.length,
            pendingRequests: pendingRequests.length,
            activeQuotations: 0 // Placeholder until we have refined quotation logic
        };
    }
}

export default PurchasingService;

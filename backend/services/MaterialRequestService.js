class MaterialRequestService {
  constructor(materialRequestRepository, inventoryRepository) {
    this.materialRequestRepository = materialRequestRepository;
    this.inventoryRepository = inventoryRepository;
  }

  async createRequest(facultyId, courseId, items) {
    if (!facultyId || (!courseId && courseId !== null) || !items || items.length === 0) {
      throw new Error("Missing required fields");
    }
    return await this.materialRequestRepository.createRequest({
      facultyId,
      courseId,
      items,
    });
  }

  async reviewRequest(requestId, itemsWithCost) {
    // itemsWithCost: array of { itemId, estimatedCost }
    // Fetch request to get current items
    const request = await this.materialRequestRepository.findById(requestId);
    if (!request) throw new Error("Request not found");

    let requiresPurchasing = false;

    for (const item of request.items) {
      const costEntry = itemsWithCost.find(i => i.itemId === item.id);
      const estCost = costEntry ? parseFloat(costEntry.estimatedCost) : 0;

      // Find matching inventory item by name (Exact match for now)
      const inventoryItems = await this.inventoryRepository.getAllItems();
      const inventoryItem = inventoryItems.find(i => i.name.toLowerCase() === item.name.toLowerCase());

      let status = 'TO_PURCHASE';

      if (inventoryItem) {
          // Rule: If Inventory >= 2 * Requested
          if (inventoryItem.quantity >= 2 * item.quantity) {
              status = 'INVENTORY_FULFILLED';
              // Deduct from inventory
              await this.inventoryRepository.updateStock(inventoryItem.id, -item.quantity);
          } else {
              requiresPurchasing = true;
          }
      } else {
          requiresPurchasing = true;
      }

      // Update MaterialItem
      await this.materialRequestRepository.updateItemStatusAndCost(item.id, status, estCost);
    }

    // Update Request Status
    // If ANY item needs purchasing, send to purchasing workflow.
    // Otherwise (all fulfilled), mark as APPROVED/COMPLETED.
    const finalStatus = requiresPurchasing ? 'SENT_TO_PURCHASING' : 'FULFILLED_BY_INVENTORY';
    
    return await this.materialRequestRepository.updateStatus(requestId, finalStatus);
  }

  async rejectRequest(requestId, reason) {
    const request = await this.materialRequestRepository.findById(requestId);
    if (!request) throw new Error("Request not found");

    // Todo: Add reason to history or separate field?
    // For now, reusing updateStatus which adds history. Ideally we store the reason too.
    // Assuming updateStatus handles history creation, we might need to modify repo to accept reason/comment.
    // Let's stick to status REJECTED for now.
    return await this.materialRequestRepository.updateStatus(requestId, 'REJECTED');
  }

  async getFacultyRequests(facultyId) {
    return await this.materialRequestRepository.findByFacultyId(facultyId);
  }

  async getPendingRequests() {
      // Fetch all requests with status SUBMITTED, SEEN_BY_INVENTORY, etc.
      // For simplicity, just everything not REJECTED or APPROVED?
      // Or strict "SUBMITTED" and "SEEN_BY_INVENTORY".
      return await this.materialRequestRepository.findPendingRequests();
  }

  async searchRequests(filters) {
      return await this.materialRequestRepository.search(filters);
  }

  async reviseRequest(requestId, itemsWithChanges) {
       // Logic for revision (adds to history)
       // For this MVP, we update costs and maybe status.
       // Does NOT handle stock rollback currently to keep it safe.
       // Just updates costs/status and adds 'REVISED' history.
       
       for (const item of itemsWithChanges) {
           await this.materialRequestRepository.updateItemStatusAndCost(item.id, item.status, parseFloat(item.estimatedCost));
       }
       return await this.materialRequestRepository.updateStatus(requestId, 'REVISED');
  }

  async getRequestDetails(id) {
      const request = await this.materialRequestRepository.findById(id);
      if (!request) throw new Error("Request not found");
      return request;
  }

  async getAllCourses() {
      return await this.materialRequestRepository.findAllCourses();
  }

  async getDashboardStats(facultyId) {
      return await this.materialRequestRepository.getDashboardStats(facultyId);
  }
}

export default MaterialRequestService;

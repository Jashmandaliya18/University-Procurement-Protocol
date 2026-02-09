class InventoryService {
  constructor(inventoryRepository) {
    this.inventoryRepository = inventoryRepository;
  }

  async getAllInventory() {
    return await this.inventoryRepository.getAllItems();
  }

  async addInventoryItem(data) {
    // Constraint: Unique Item (Name + Specification)
    const existingItem = await this.inventoryRepository.findByNameAndSpec(data.name, data.specification || data.spec);
    
    if (existingItem) {
        // Option 1: Throw error
        throw new Error(`Item '${data.name}' with spec '${data.specification || data.spec}' already exists. Please update stock instead.`);
        
        // Option 2: Auto-merge stock? (User asked for uniqueness, usually implies preventing duplicates in list)
        // defaulting to Error to prompt user to use Update Stock.
    }

    return await this.inventoryRepository.addItem(data);
  }

  async updateInventoryItem(id, data) {
    return await this.inventoryRepository.updateItem(id, data);
  }

  async deleteInventoryItem(id) {
    return await this.inventoryRepository.deleteItem(id);
  }

  async getDashboardStats() {
      return await this.inventoryRepository.getDashboardStats();
  }
}

export default InventoryService;

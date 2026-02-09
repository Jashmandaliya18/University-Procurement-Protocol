class InventoryController {
  constructor(inventoryService) {
    this.inventoryService = inventoryService;
  }

  getAll = async (req, res) => {
    try {
      const items = await this.inventoryService.getAllInventory();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  create = async (req, res) => {
    try {
      const item = await this.inventoryService.addInventoryItem(req.body);
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  update = async (req, res) => {
    try {
      const { id } = req.params;
      const item = await this.inventoryService.updateInventoryItem(id, req.body);
      res.json(item);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  delete = async (req, res) => {
    try {
      const { id } = req.params;
      await this.inventoryService.deleteInventoryItem(id);
      res.json({ message: "Item deleted successfully" });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  getStats = async (req, res) => {
      try {
          const stats = await this.inventoryService.getDashboardStats();
          res.json(stats);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }
}

export default InventoryController;

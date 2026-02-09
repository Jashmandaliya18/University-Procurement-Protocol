class SupplierService {
  constructor(supplierRepository) {
    this.supplierRepository = supplierRepository;
  }

  async addSupplier(data) {
    const { name, email, phone, address } = data;
    if (!name || !email) throw new Error("Name and Email are required");
    return await this.supplierRepository.create({ name, email, phone, address });
  }

  async getAllSuppliers() {
    return await this.supplierRepository.findAll();
  }

  async getSupplierById(id) {
    const supplier = await this.supplierRepository.findById(id);
    if (!supplier) throw new Error("Supplier not found");
    return supplier;
  }

  async updateSupplier(id, data) {
      // Check existence first? optional, but good for error messages.
      return await this.supplierRepository.update(id, data);
  }

  async deleteSupplier(id) {
      return await this.supplierRepository.delete(id);
  }

  async addMaterialToSupplier(supplierId, materialData) {
     const supplier = await this.supplierRepository.findById(supplierId);
     if (!supplier) throw new Error("Supplier not found");
     
     // materialData: { materialName } only, price is removed
     return await this.supplierRepository.addMaterial(supplierId, materialData);
  }
}

export default SupplierService;

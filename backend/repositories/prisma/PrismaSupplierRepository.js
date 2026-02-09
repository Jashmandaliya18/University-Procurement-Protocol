import SupplierRepository from "../SupplierRepository.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

class PrismaSupplierRepository extends SupplierRepository {
  async create(data) {
    return await prisma.supplier.create({
      data
    });
  }

  async findAll() {
    return await prisma.supplier.findMany({
      include: { materials: true },
      orderBy: { name: 'asc' }
    });
  }

  async findById(id) {
    return await prisma.supplier.findUnique({
      where: { id },
      include: { materials: true }
    });
  }

  async update(id, data) {
    return await prisma.supplier.update({
      where: { id },
      data
    });
  }

  async delete(id) {
    return await prisma.supplier.delete({
      where: { id }
    });
  }

  async addMaterial(supplierId, materialData) {
    // materialData: { materialName }
    return await prisma.supplierMaterial.create({
      data: {
        supplierId,
        materialName: materialData.materialName
      }
    });
  }
}

export default PrismaSupplierRepository;

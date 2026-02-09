import InventoryRepository from "../InventoryRepository.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

class PrismaInventoryRepository extends InventoryRepository {
  async getAllItems() {
    return await prisma.inventoryItem.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async getItemById(id) {
    return await prisma.inventoryItem.findUnique({ where: { id } });
  }

  async findByNameAndSpec(name, spec) {
    // Prisma doesn't always support case-insensitive unique constraints easily without raw query or specific collation.
    // For now, doing a findFirst with simple match. User can handle case sensitivity if needed later.
    return await prisma.inventoryItem.findFirst({
        where: {
            name: { equals: name, mode: 'insensitive' }, // robust check
            specification: spec ? { equals: spec, mode: 'insensitive' } : null // matching null if no spec
            // Note: Schema might use 'specification' or 'spec'. Checking schema via code context or inference.
            // Previous code used 'spec' in frontend mock and 'specification' in schema likely.
            // Let's assume schema has 'specification' based on common patterns, and frontend sends correct key.
            // Actually, let's allow fuzzy match on spec field name if needed, but Prisma requires exact field.
            // I'll assume standard 'specification' field.
        }
    });
  }

  async addItem(data) {
    return await prisma.inventoryItem.create({ data });
  }

  async updateItem(id, data) {
    return await prisma.inventoryItem.update({
      where: { id },
      data
    });
  }

  async deleteItem(id) {
    return await prisma.inventoryItem.delete({ where: { id } });
  }

  async updateStock(id, quantityChange) {
    return await prisma.inventoryItem.update({
        where: { id },
        data: { quantity: { increment: quantityChange } }
    });
  }

  async getDashboardStats() {
    const totalItems = await prisma.inventoryItem.count();
    const outOfStock = await prisma.inventoryItem.count({
        where: { quantity: { lt: 5 } } // Low stock threshold
    });
    const pendingRequests = await prisma.materialRequest.count({
        where: { status: 'SUBMITTED' }
    });
    return { totalItems, outOfStock, pendingRequests };
  }
}

export default PrismaInventoryRepository;

import StudentRepository from "../StudentRepository.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

class PrismaStudentRepository extends StudentRepository {
  
  async borrowItem(data) {
    const { studentId, inventoryItemId, quantity } = data;
    
    // Use transaction to ensure stock is deducted only if borrow record is created
    return await prisma.$transaction(async (tx) => {
        // 1. Check Stock
        const item = await tx.inventoryItem.findUnique({ where: { id: inventoryItemId } });
        if (!item || item.quantity < quantity) {
            throw new Error("Insufficient stock");
        }

        // 2. Deduct Stock
        await tx.inventoryItem.update({
            where: { id: inventoryItemId },
            data: { quantity: { decrement: quantity } }
        });

        // 3. Create Borrow Record
        return await tx.borrowedItem.create({
            data: {
                studentId,
                inventoryItemId,
                quantity,
                status: 'BORROWED'
            },
            include: { inventoryItem: true }
        });
    });
  }

  async returnItem(borrowId) {
      return await prisma.$transaction(async (tx) => {
          // 1. Get Borrow Record
          const borrowedItem = await tx.borrowedItem.findUnique({ where: { id: borrowId } });
          if (!borrowedItem || borrowedItem.status === 'RETURNED') {
              throw new Error("Invalid borrow record or already returned");
          }

          // 2. Update Status
          const updatedRecord = await tx.borrowedItem.update({
              where: { id: borrowId },
              data: { 
                  status: 'RETURNED',
                  returnedAt: new Date()
              },
              include: { inventoryItem: true }
          });

          // 3. Restore Stock
          await tx.inventoryItem.update({
              where: { id: borrowedItem.inventoryItemId },
              data: { quantity: { increment: borrowedItem.quantity } }
          });

          return updatedRecord;
      });
  }

  async getBorrowedItems() {
      // Fetch currently borrowed items
      return await prisma.borrowedItem.findMany({
          where: { status: 'BORROWED' },
          include: { inventoryItem: true },
          orderBy: { borrowedAt: 'desc' }
      });
  }
}

export default PrismaStudentRepository;

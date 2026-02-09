import QuotationRepository from "../QuotationRepository.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

class PrismaQuotationRepository extends QuotationRepository {
  async create(data) {
    const { requestId, supplierId, totalAmount, items, token, status } = data;
    return await prisma.quotation.create({
      data: {
        requestId,
        supplierId,
        totalAmount,
        token,
        status,
        items: {
          create: items // array of { materialName, quantity, unitPrice, totalAmount }
        }
      },
      include: {
          supplier: true,
          items: true
      }
    });
  }

  async findByRequest(requestId) {
    return await prisma.quotation.findMany({
      where: { requestId },
      include: {
        supplier: true,
        items: true
      },
      orderBy: { totalAmount: 'asc' } // Default sort by cheapest
    });
  }

  async findById(id) {
    return await prisma.quotation.findUnique({
      where: { id },
      include: {
        supplier: true,
        items: true,
        request: { include: { course: true } }
      }
    });
  }

  async findByToken(token) {
      return await prisma.quotation.findUnique({
          where: { token },
          include: { 
              supplier: true, 
              items: true, 
              request: { include: { items: true, course: true } } 
          }
      });
  }

  async replaceItems(quotationId, items) {
      return await prisma.$transaction([
          prisma.quotationItem.deleteMany({ where: { quotationId } }),
          prisma.quotationItem.createMany({
              data: items.map(item => ({ ...item, quotationId }))
          })
      ]);
  }

  async updateStatus(id, status, totalAmount) {
    const data = { status };
    if (totalAmount !== undefined) data.totalAmount = totalAmount;
    
    return await prisma.quotation.update({
      where: { id },
      data
    });
  }
}

export default PrismaQuotationRepository;

import MaterialRequestRepository from "../MaterialRequestRepository.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

class PrismaMaterialRequestRepository extends MaterialRequestRepository {
  async createRequest(data) {
    const { facultyId, courseId, items } = data;
    return await prisma.materialRequest.create({
      data: {
        facultyId,
        courseId,
        items: {
          create: items, // Expects array of { name, quantity, specification, details }
        },
        history: {
          create: {
            status: "SUBMITTED",
            changedBy: facultyId,
          },
        },
      },
      include: {
        items: true,
        course: true,
      },
    });
  }

  async findByFacultyId(facultyId) {
    return await prisma.materialRequest.findMany({
      where: { facultyId },
      include: {
        course: true,
        items: true,
        history: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStatus(status) {
    return await prisma.materialRequest.findMany({
      where: { status },
           include: {
        course: true,
        items: true,
        history: true,
        faculty: { select: { username: true, email: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  async findPendingRequests() {
      return await prisma.materialRequest.findMany({
          where: {
              status: { in: ['SUBMITTED', 'SEEN_BY_INVENTORY'] }
          },
          include: {
              items: true,
              course: true,
              faculty: { select: { username: true, email: true } }
          },
          orderBy: { createdAt: 'asc' }
      });
  }

  async findById(id) {
    return await prisma.materialRequest.findUnique({
      where: { id },
      include: {
        course: true,
        items: true,
        history: {
          orderBy: { timestamp: 'asc' }
        },
        faculty: {
            select: { username: true, email: true }
        }
      },
    });
  }

  async findAll() {
      return await prisma.materialRequest.findMany({
          include: {
              course: true,
              faculty: {
                  select: { username: true }
              },
              items: true
          },
          orderBy: { createdAt: 'desc' }
      })
  }

  async findAllCourses() {
      return await prisma.course.findMany({
          orderBy: { name: 'asc' }
      });
  }

  async getDashboardStats(facultyId) {
    const pending = await prisma.materialRequest.count({
      where: { facultyId, status: { in: ['SUBMITTED', 'SEEN_BY_INVENTORY', 'VERIFIED', 'SENT_TO_PURCHASING', 'SEEN_BY_PURCHASING'] } }
    });
    const approved = await prisma.materialRequest.count({
      where: { facultyId, status: { in: ['APPROVED', 'ORDERED'] } }
    });
    const rejected = await prisma.materialRequest.count({
      where: { facultyId, status: 'REJECTED' }
    });

    return { pending, approved, rejected };
  }

  async updateItemStatusAndCost(itemId, status, estimatedCost) {
    return await prisma.materialItem.update({
        where: { id: itemId },
        data: { status, estimatedCost }
    });
  }

  async updateStatus(requestId, status) {
      return await prisma.materialRequest.update({
          where: { id: requestId },
          data: { 
              status,
              history: {
                  create: { status, changedBy: 'SYSTEM' } // Todo: Pass actual user
              }
          }
      });
  }
  async search(filters) {
    const { query, date, status } = filters;
    const where = {};

    if (query) {
      where.OR = [
        { course: { name: { contains: query, mode: 'insensitive' } } },
        { items: { some: { name: { contains: query, mode: 'insensitive' } } } }
      ];
    }
    
    if (date) {
        // Simple string matching or date range? User said "datewise filter".
        // Assuming YYYY-MM-DD passed from frontend.
        // Prisma range search for that day.
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        where.createdAt = {
            gte: startDate,
            lt: endDate
        };
    }

    if (status) {
        where.status = status;
    }

    if (filters.facultyId) {
        where.facultyId = filters.facultyId;
    }

    // Default: Show pending if no status, or allow "all".
    // Or if checking "Past Request Status", we search all.

    return await prisma.materialRequest.findMany({
        where,
        include: {
            course: true,
            items: true,
            faculty: { select: { username: true } },
            history: true
        },
        orderBy: { createdAt: 'desc' }
    });
  }
}

export default PrismaMaterialRequestRepository;

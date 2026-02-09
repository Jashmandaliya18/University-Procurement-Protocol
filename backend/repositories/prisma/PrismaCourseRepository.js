import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class PrismaCourseRepository {
  
  async findAll() {
    return await prisma.course.findMany({
      orderBy: { code: 'asc' }
    });
  }

  async findById(id) {
    return await prisma.course.findUnique({
      where: { id }
    });
  }

  async create(data) {
    return await prisma.course.create({
      data
    });
  }

  async update(id, data) {
    return await prisma.course.update({
      where: { id },
      data
    });
  }

  async delete(id) {
    return await prisma.course.delete({
      where: { id }
    });
  }
}

export default PrismaCourseRepository;

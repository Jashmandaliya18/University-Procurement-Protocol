import UserRepository from '../UserRepository.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class PrismaUserRepository extends UserRepository {
  async createUser(userData) {
    return await prisma.user.create({
      data: userData,
    });
  }

  async findUserByEmail(email) {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id) {
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  async findUserByEmailOrUsername(identifier) {
    return await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { username: identifier },
        ],
      },
    });
  }
  async findAll() {
    return await prisma.user.findMany({
      orderBy: { username: 'asc' }
    });
  }

  async updateUser(id, data) {
    if (data.password) {
        // If updating password, it should be hashed by service before repository, 
        // OR repository handles it if we assume raw data. 
        // Ideally Service handles hashing. Repository just saves.
    }
    return await prisma.user.update({
      where: { id },
      data
    });
  }

  async deleteUser(id) {
    return await prisma.user.delete({
      where: { id }
    });
  }
}

export default PrismaUserRepository;

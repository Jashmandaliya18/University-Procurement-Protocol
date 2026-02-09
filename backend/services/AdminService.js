import bcrypt from 'bcryptjs';

class AdminService {
    constructor(userRepository, courseRepository, materialRequestRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.materialRequestRepository = materialRequestRepository;
    }

    // --- User Management ---
    async getAllUsers() {
        return await this.userRepository.findAll();
    }

    async createUser(data) {
        const { username, email, password, role } = data;
        const hashedPassword = await bcrypt.hash(password, 10);
        return await this.userRepository.createUser({
            username,
            email,
            password: hashedPassword,
            role
        });
    }

    async updateUser(id, data) {
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }
        return await this.userRepository.updateUser(id, data);
    }

    async deleteUser(id) {
        // Prevent deleting self? Logic usually in controller or frontend check.
        return await this.userRepository.deleteUser(id);
    }

    // --- Course Management ---
    async getAllCourses() {
        return await this.courseRepository.findAll();
    }

    async createCourse(data) {
        return await this.courseRepository.create(data);
    }

    async updateCourse(id, data) {
        return await this.courseRepository.update(id, data);
    }

    async deleteCourse(id) {
        return await this.courseRepository.delete(id);
    }

    // --- Dashboard Stats ---
    async getDashboardStats() {
        const users = await this.userRepository.findAll();
        const courses = await this.courseRepository.findAll();
        // Assuming RequestRepo has findAll or similar
        // We'll fetch all requests to show global tracking
        // Or specific count method
        // For now, let's just return counts if we want speed, or all data if small.
        // Let's assume we want total counts.
        
        return {
            totalUsers: users.length,
            totalCourses: courses.length,
            // totalRequests: ... (need to add findAll to RequestRepo or use Prisma directly via Repo)
        };
    }

    async getAllRequests() {
         // We need to add findAll to PrismaMaterialRequestRepository
         // Or rely on a new method.
         // Let's assume we will add it.
         if (this.materialRequestRepository.findAll) {
             return await this.materialRequestRepository.findAll();
         }
         return [];
    }
}

export default AdminService;

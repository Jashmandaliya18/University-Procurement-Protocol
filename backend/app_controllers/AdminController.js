class AdminController {
    constructor(adminService) {
        this.adminService = adminService;
    }

    // Users
    getAllUsers = async (req, res) => {
        try {
            const users = await this.adminService.getAllUsers();
            res.json(users);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    createUser = async (req, res) => {
        try {
            const user = await this.adminService.createUser(req.body);
            res.status(201).json(user);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    updateUser = async (req, res) => {
        try {
            const { id } = req.params;
            const user = await this.adminService.updateUser(id, req.body);
            res.json(user);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    deleteUser = async (req, res) => {
        try {
            const { id } = req.params;
            await this.adminService.deleteUser(id);
            res.json({ message: "User deleted" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Courses
    getAllCourses = async (req, res) => {
        try {
            const courses = await this.adminService.getAllCourses();
            res.json(courses);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    createCourse = async (req, res) => {
        try {
            const course = await this.adminService.createCourse(req.body);
            res.status(201).json(course);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    updateCourse = async (req, res) => {
        try {
            const { id } = req.params;
            const course = await this.adminService.updateCourse(id, req.body);
            res.json(course);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    deleteCourse = async (req, res) => {
        try {
            const { id } = req.params;
            await this.adminService.deleteCourse(id);
            res.json({ message: "Course deleted" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Stats & Requests
    getStats = async (req, res) => {
        try {
            const stats = await this.adminService.getDashboardStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    getAllRequests = async (req, res) => {
        try {
            const requests = await this.adminService.getAllRequests();
            res.json(requests);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default AdminController;

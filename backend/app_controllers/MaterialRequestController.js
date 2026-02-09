class MaterialRequestController {
  constructor(materialRequestService) {
    this.materialRequestService = materialRequestService;
  }

  createRequest = async (req, res) => {
    try {
      const { courseId, items } = req.body;
      const facultyId = req.user.userId; // Extracted from JWT token
      
      const request = await this.materialRequestService.createRequest(facultyId, courseId, items);
      res.status(201).json({ message: "Request created successfully", request });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  getMyRequests = async (req, res) => {
    try {
      const facultyId = req.user.userId;
      const requests = await this.materialRequestService.getFacultyRequests(facultyId);
      res.status(200).json(requests);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };

  getPendingRequests = async (req, res) => {
      try {
          // Todo: Ensure only Inventory Staff can access this? Verified by route middleware ideally
          const requests = await this.materialRequestService.getPendingRequests();
          res.json(requests);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }

  searchRequests = async (req, res) => {
      try {
          const { query, date, status } = req.query;
          const filters = { query, date, status };
          
          // Scope search for non-admin/non-inventory users (i.e. Faculty)
          if (req.user.role === 'FACULTY') {
              filters.facultyId = req.user.userId;
          }

          const requests = await this.materialRequestService.searchRequests(filters);
          res.json(requests);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }

  getRequestById = async (req, res) => {
      try {
          const { id } = req.params;
          const request = await this.materialRequestService.getRequestDetails(id);
           // Optional: Check if user is allowed to view this request
          res.status(200).json(request);
      } catch (error) {
          res.status(404).json({ message: error.message });
      }
  }

  getAllCourses = async (req, res) => {
    try {
        // This should conceptually be in a CourseController or Service, but for speed putting here.
        // Actually, create a simple method in service.
        const courses = await this.materialRequestService.getAllCourses();
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
  }

  getDashboardStats = async (req, res) => {
    try {
        const facultyId = req.user.userId;
        const stats = await this.materialRequestService.getDashboardStats(facultyId);
        res.status(200).json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
  }

  reviewRequest = async (req, res) => {
      try {
          const { id } = req.params;
          const { items } = req.body; // Array of { itemId, estimatedCost }
          const result = await this.materialRequestService.reviewRequest(id, items);
          res.json(result);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }

  rejectRequest = async (req, res) => {
      try {
          const { id } = req.params;
          const { reason } = req.body;
          const result = await this.materialRequestService.rejectRequest(id, reason);
          res.json(result);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }
}

export default MaterialRequestController;

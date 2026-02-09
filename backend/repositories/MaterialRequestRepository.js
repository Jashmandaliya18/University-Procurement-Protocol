class MaterialRequestRepository {
  constructor() {
    if (this.constructor === MaterialRequestRepository) {
      throw new Error("Cannot instantiate abstract class MaterialRequestRepository directly.");
    }
  }

  async createRequest(data) {
    throw new Error("Method 'createRequest' must be implemented.");
  }

  async findByFacultyId(facultyId) {
    throw new Error("Method 'findByFacultyId' must be implemented.");
  }

  async findById(id) {
    throw new Error("Method 'findById' must be implemented.");
  }

  async findAll() {
      throw new Error("Method 'findAll' must be implemented.");
  }
}

export default MaterialRequestRepository;

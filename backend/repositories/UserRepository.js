class UserRepository {
    constructor() {
      if (this.constructor === UserRepository) {
        throw new Error("Cannot instantiate abstract class UserRepository directly.");
      }
    }
  
    async createUser(userData) {
      throw new Error("Method 'createUser' must be implemented.");
    }
  
    async findUserByEmail(email) {
      throw new Error("Method 'findUserByEmail' must be implemented.");
    }
  
    async findUserById(id) {
      throw new Error("Method 'findUserById' must be implemented.");
    }
  }
  
  export default UserRepository;

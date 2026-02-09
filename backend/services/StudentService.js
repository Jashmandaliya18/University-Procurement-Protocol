class StudentService {
  constructor(studentRepository) {
    this.studentRepository = studentRepository;
  }

  async borrowItem(studentId, inventoryItemId, quantity) {
    if (!studentId || !inventoryItemId || !quantity) {
        throw new Error("Missing required fields");
    }
    return await this.studentRepository.borrowItem({ studentId, inventoryItemId, quantity });
  }

  async returnItem(borrowId) {
      return await this.studentRepository.returnItem(borrowId);
  }

  async getBorrowedItems() {
      return await this.studentRepository.getBorrowedItems();
  }
}

export default StudentService;

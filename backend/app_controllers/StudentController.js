class StudentController {
  constructor(studentService) {
    this.studentService = studentService;
  }

  borrow = async (req, res) => {
    try {
      const { studentId, inventoryItemId, quantity } = req.body;
      const result = await this.studentService.borrowItem(studentId, inventoryItemId, parseInt(quantity));
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };

  returnItem = async (req, res) => {
      try {
          const { id } = req.params;
          const result = await this.studentService.returnItem(id);
          res.json(result);
      } catch (error) {
          res.status(400).json({ message: error.message });
      }
  };

  getAllBorrowed = async (req, res) => {
      try {
          const items = await this.studentService.getBorrowedItems();
          res.json(items);
      } catch (error) {
          res.status(500).json({ message: error.message });
      }
  }
}

export default StudentController;

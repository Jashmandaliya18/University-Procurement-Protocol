class AuthController {
    constructor(authService) {
      this.authService = authService;
    }
  
    register = async (req, res) => {
      try {
        const { name, email, password, role, username } = req.body;
        // Basic validation could go here or in a middleware
        if (!email || !password || !role || !username) {
             return res.status(400).json({ message: "Missing required fields" });
        }
  
        const user = await this.authService.register(name, email, password, role, username);
        res.status(201).json({ message: 'User registered successfully', userId: user.id });
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    };
  
    login = async (req, res) => {
      try {
        const { identifier, password } = req.body; // identifier can be email or username
        const result = await this.authService.login(identifier, password);
        res.status(200).json(result);
      } catch (error) {
        res.status(401).json({ message: error.message });
      }
    };
  }
  
  export default AuthController;

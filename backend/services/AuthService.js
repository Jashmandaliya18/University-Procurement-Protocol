import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

class AuthService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async login(identifier, password) {
    const user = await this.userRepository.findUserByEmailOrUsername(identifier);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'your_super_secret_key', // Fallback for dev
      { expiresIn: '1h' }
    );

    return { user, token };
  }
}

export default AuthService;

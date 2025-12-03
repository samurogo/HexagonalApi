const RegisterUser = require('../usecases/registerUser');
const LoginUser = require('../usecases/loginUser');

class AuthController {
  constructor({ userRepository, jwtSecret, jwtExpiresIn }) {
    this.userRepository = userRepository;
    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn;
  }

  async register(req, res) {
    try {
      const registerUC = new RegisterUser(this.userRepository);
      const result = await registerUC.execute(req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (err) {
      if (err.code === 'USER_EXISTS') {
        return res.status(409).json({ success: false, message: err.message });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async login(req, res) {
    try {
      const loginUC = new LoginUser(
        this.userRepository,
        this.jwtSecret,
        this.jwtExpiresIn
      );
      const result = await loginUC.execute(req.body);
      return res.json({ success: true, data: result });
    } catch (err) {
      if (err.code === 'INVALID_CREDENTIALS') {
        return res.status(401).json({ success: false, message: err.message });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  async me(req, res) {
    try {
      const userId = req.user.sub;

      const user = await this.userRepository.findById(userId);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: 'Usuario no encontrado' });
      }

      return res.json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      });
    } catch (err) {
      return res
        .status(500)
        .json({ success: false, message: 'Error al obtener datos del usuario' });
    }
  }
}

module.exports = AuthController;

const bcrypt = require('bcrypt'); // O bcryptjs si usas ese
const jwt = require('jsonwebtoken');

class AuthController {
  constructor({ userRepository, jwtSecret, jwtExpiresIn }) {
    this.userRepository = userRepository;
    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn;
  }

  async registerUser(req, res) {
    try {
     const { name, email, password, role } = req.body;
      
      console.log(`📝 Intento de registro: ${email}`);
      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'El usuario ya existe' });
      }
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const newUser = {
        name,
        email,
        passwordHash,
        googleId: undefined, 
        role: role || 'estudiante',
        createdAt: new Date()
      };
      const createdUser = await this.userRepository.create(newUser);

      console.log(`✅ Usuario registrado con ID: ${createdUser.id}`);
      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role
        }
      });

    } catch (error) {
      console.error('❌ Error en registerUser:', error);
      if (error.code === 11000) {
         return res.status(400).json({ success: false, message: 'Error: El usuario ya existe.' });
      }
      res.status(500).json({ success: false, message: 'Error del servidor al registrar' });
    }
  }
  async loginUser(req, res) {
    try {
      const { email, password,role } = req.body;
      const user = await this.userRepository.findByEmail(email);
      
      if (!user) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
      if (!user.passwordHash) return res.status(400).json({ success: false, message: 'Este usuario usa Google Login.' });

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });

      const payload = { id: user.id, email: user.email, name: user.name };
      const token = jwt.sign(payload, this.jwtSecret, { expiresIn: this.jwtExpiresIn });

      res.json({
        success: true,
        token: 'Bearer ' + token,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role 
        }
      });

    } catch (error) {
      console.error('❌ Error en loginUser:', error);
      res.status(500).json({ success: false, message: 'Error del servidor al iniciar sesión' });
    }
  }
}

module.exports = AuthController;
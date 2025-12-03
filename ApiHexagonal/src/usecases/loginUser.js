const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class LoginUser {
  constructor(userRepo, jwtSecret, jwtExpiresIn = '1h') {
    this.userRepo = userRepo;
    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn;
  }

  async execute({ email, password }) {
    if (!email || !password) {
      throw new Error('email y password son requeridos');
    }

    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      const err = new Error('Credenciales inválidas');
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      const err = new Error('Credenciales inválidas');
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }

    const payload = { sub: user.id, email: user.email };
    const token = jwt.sign(payload, this.jwtSecret, { expiresIn: this.jwtExpiresIn });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    };
  }
}

module.exports = LoginUser;

const bcrypt = require('bcryptjs');
const UserEntity = require('../domain/userEntity');

const SALT_ROUNDS = 10;

class RegisterUser {
  constructor(userRepo) {
    this.userRepo = userRepo;
  }

  async execute({ email, password, name }) {
    if (!email || !password) {
      throw new Error('email y password son requeridos');
    }

    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      const err = new Error('Usuario ya existe');
      err.code = 'USER_EXISTS';
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userEntity = new UserEntity({ email, passwordHash, name });

    const created = await this.userRepo.create(userEntity);

    return {
      id: created.id,
      email: created.email,
      name: created.name,
      createdAt: created.createdAt
    };
  }
}

module.exports = RegisterUser;

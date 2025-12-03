const mongoose = require('mongoose');
const UserRepository = require('../domain/userRepository');
const UserEntity = require('../domain/userEntity');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.model('User', userSchema);

class MongoUserRepository extends UserRepository {
  constructor() {
    super();
  }

  async create(userEntity) {
    const created = await UserModel.create({
      email: userEntity.email,
      passwordHash: userEntity.passwordHash,
      name: userEntity.name,
      createdAt: userEntity.createdAt
    });
    return new UserEntity({
      id: created._id.toString(),
      email: created.email,
      passwordHash: created.passwordHash,
      name: created.name,
      createdAt: created.createdAt
    });
  }

  async findByEmail(email) {
    const u = await UserModel.findOne({ email }).lean();
    if (!u) return null;
    return new UserEntity({
      id: u._id.toString(),
      email: u.email,
      passwordHash: u.passwordHash,
      name: u.name,
      createdAt: u.createdAt
    });
  }

  async findById(id) {
    const u = await UserModel.findById(id).lean();
    if (!u) return null;
    return new UserEntity({
      id: u._id.toString(),
      email: u.email,
      passwordHash: u.passwordHash,
      name: u.name,
      createdAt: u.createdAt
    });
  }
}

module.exports = MongoUserRepository;

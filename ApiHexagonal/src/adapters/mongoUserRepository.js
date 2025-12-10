const mongoose = require('mongoose');
const UserRepository = require('../domain/userRepository');
const UserEntity = require('../domain/userEntity');
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: function() { return !this.googleId; } }, 
  name: { type: String },
  googleId: { type: String, unique: true, sparse: true }, 
  role: { 
    type: String, 
    enum: ['estudiante', 'maestro', 'tutor'], // Solo permitimos estos valores
    default: 'estudiante',
    required: true 
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

const UserModel = mongoose.model('User', userSchema);

class MongoUserRepository extends UserRepository {
  constructor() {
    super();
  }

  async create(userEntity) {
    const created = await UserModel.create({
      email: userEntity.email,
      passwordHash: userEntity.passwordHash,
      googleId: userEntity.googleId, 
      name: userEntity.name,
      role: userEntity.role || 'estudiante',
      createdAt: userEntity.createdAt
    });
    
    return new UserEntity({
      id: created._id.toString(),
      email: created.email,
      passwordHash: created.passwordHash,
      googleId: created.googleId,
      name: created.name,
      role: created.role,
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
      googleId: u.googleId,
      name: u.name,
      role: u.role,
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
      googleId: u.googleId,
      name: u.name,
      createdAt: u.createdAt
    });
  }
  
  async findByGoogleId(googleId) {
    const u = await UserModel.findOne({ googleId }).lean();
    if (!u) return null;
    return new UserEntity({
      id: u._id.toString(),
      email: u.email,
      passwordHash: u.passwordHash,
      googleId: u.googleId,
      name: u.name,
      createdAt: u.createdAt
    });
  }
}

module.exports = MongoUserRepository;
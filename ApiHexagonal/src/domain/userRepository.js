class UserRepository {
  async create(userEntity) {
    throw new Error('Not implemented');
  }
  async findByEmail(email) {
    throw new Error('Not implemented');
  }
  async findById(id) {
    throw new Error('Not implemented');
  }
  // 🆕 Nuevo método para buscar por Google ID
  async findByGoogleId(googleId) {
    throw new Error('Not implemented');
  }
}

module.exports = UserRepository;
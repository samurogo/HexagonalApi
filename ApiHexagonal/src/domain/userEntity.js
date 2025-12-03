class UserEntity {
  constructor({ id = null, email, passwordHash, name = null, createdAt = new Date() }) {
    this.id = id;
    this.email = email;
    this.passwordHash = passwordHash;
    this.name = name;
    this.createdAt = createdAt;
  }
}

module.exports = UserEntity;

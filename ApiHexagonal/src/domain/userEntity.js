class UserEntity {
  // Ahora passwordHash y googleId son opcionales
  constructor({ id = null, email, passwordHash = null, googleId = null, name = null, createdAt = new Date() }) {
    this.id = id;
    this.email = email;
    this.passwordHash = passwordHash;
    this.googleId = googleId; // 🆕 Campo para Google ID
    this.name = name;
    this.createdAt = createdAt;
  }
}

module.exports = UserEntity;
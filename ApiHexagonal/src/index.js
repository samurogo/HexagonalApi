require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const MongoUserRepository = require('./adapters/mongoUserRepository');
const AuthController = require('./controllers/authController');
const makeAuthRoutes = require('./routes/authRoutes');

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_example';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

const start = async () => {
  if (!MONGO_URI) {
    console.error('MONGO_URI no definido en .env');
    process.exit(1);
  }

  await connectDB(MONGO_URI);

  const userRepository = new MongoUserRepository();
  const authController = new AuthController({ userRepository, jwtSecret: JWT_SECRET, jwtExpiresIn: JWT_EXPIRES_IN });

  const app = express();
  app.use(express.json());

  app.use('/api/auth', makeAuthRoutes(authController));

  app.get('/', (req, res) => res.send('API Hexagonal - Auth'));

  app.listen(PORT, () => {
    console.log(`Server escuchando en http://localhost:${PORT}`);
  });
};

start();

// index.js (Backend - Servidor 3005)

// Carga las variables de entorno inmediatamente
require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');

const session = require('express-session'); 
const passport = require('./config/passport'); // 🆕 Asegúrate de crear este archivo
// ----------------------------------------------------

// Componentes de la Arquitectura Hexagonal
const MongoUserRepository = require('./adapters/mongoUserRepository');
const AuthController = require('./controllers/authController');
const makeAuthRoutes = require('./routes/authRoutes'); // Asumo que este es el nombre correcto

// Definición de Variables de Entorno (necesarias para evitar ReferenceError)
const PORT = process.env.PORT || 3005;
const MONGO_URI = process.env.MONGO_URI; 
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_example';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

const start = async () => {
  // Verificación de variables de entorno críticas
  if (!MONGO_URI) {
    console.error('MONGO_URI no definido en .env');
    process.exit(1);
  }

  // Conexión a MongoDB
  await connectDB(MONGO_URI);

  // Inicialización de las dependencias
  const userRepository = new MongoUserRepository();
  const authController = new AuthController({ userRepository, jwtSecret: JWT_SECRET, jwtExpiresIn: JWT_EXPIRES_IN });

  const app = express();
  app.use(express.json());

  // ----------------------------------------------------\
  // Middlewares de Sesión y Passport para Google OAuth
  // ----------------------------------------------------\
  app.use(session({ 
      secret: JWT_SECRET, 
      resave: false, 
      saveUninitialized: false,
      cookie: { maxAge: 1000 * 60 * 60 * 24 } // Cookie de sesión por 24 horas
  }));
  app.use(passport.initialize());
  app.use(passport.session());

  // ----------------------------------------------------\
  // Rutas
  // ----------------------------------------------------\
  // 1. Ruta para Google OAuth
  app.use('/api/auth', makeAuthRoutes(authController, passport)); 

  // ✅ 2. RUTA CORREGIDA: Habilita el registro y login simple de Flutter
  app.use('/api/users', makeAuthRoutes(authController, passport)); 

  app.get('/', (req, res) => res.send('API Hexagonal - Auth y Google OAuth integrados'));

  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log('🔥 MongoDB Conectado Exitosamente');
  });
};

start().catch((err) => {
  console.error('Error al iniciar la API:', err);
  process.exit(1);
});
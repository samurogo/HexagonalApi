const path = require('path');
const dotenv = require('dotenv');

// ==========================================
// 1. CARGA ROBUSTA DE VARIABLES DE ENTORNO
// ==========================================
// Intentamos cargar .env desde la carpeta actual (src)
let envConfig = dotenv.config({ path: path.resolve(__dirname, '.env') });

// Si falla, intentamos cargar desde la carpeta padre (ApiHexagonal)
if (envConfig.error) {
  console.log("⚠️ No se encontró .env en la carpeta actual, buscando en la carpeta de arriba...");
  envConfig = dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

// Verificación final para que sepas qué está pasando
if (envConfig.error) {
  console.error("❌ ERROR CRÍTICO: No se encontró el archivo .env en ninguna parte.");
} else {
  console.log("✅ Configuración cargada exitosamente.");
}

// ==========================================
// 2. IMPORTACIONES DEL SISTEMA
// ==========================================
const express = require('express');
const connectDB = require('./config/db');
const MongoUserRepository = require('./adapters/mongoUserRepository');
const AuthController = require('./controllers/authController');
const makeAuthRoutes = require('./routes/authRoutes');

// ==========================================
// 3. CONFIGURACIÓN
// ==========================================
const PORT = process.env.PORT || 3001; // Puerto 3001 por defecto
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret_example';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

// ==========================================
// 4. INICIO DEL SERVIDOR
// ==========================================
const start = async () => {
  // Validación de seguridad: Sin base de datos, no arrancamos
  if (!MONGO_URI) {
    console.error('❌ ERROR: MONGO_URI no está definido. Revisa tu archivo .env');
    console.error('   Esperaba algo como: mongodb://localhost:27017/edumentor_auth');
    process.exit(1);
  }

  try {
    // Conectar a la Base de Datos
    await connectDB(MONGO_URI);
    console.log("🔥 MongoDB de Auth Conectado");

    // Inyección de Dependencias (Hexagonal)
    const userRepository = new MongoUserRepository();
    const authController = new AuthController({ 
        userRepository, 
        jwtSecret: JWT_SECRET, 
        jwtExpiresIn: JWT_EXPIRES_IN 
    });

    // Configurar Express
    const app = express();
    app.use(express.json()); // Para entender JSON

    // Rutas
    app.use('/api/auth', makeAuthRoutes(authController));

    // Ruta de prueba rápida
    app.get('/', (req, res) => res.send('API Hexagonal - Auth Funcionando 🔐'));

    // Encender
    app.listen(PORT, () => {
      console.log(`🚀 Server Auth escuchando en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
};

start();
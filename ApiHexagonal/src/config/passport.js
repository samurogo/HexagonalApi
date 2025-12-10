const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const MongoUserRepository = require('../adapters/mongoUserRepository');
const UserEntity = require('../domain/userEntity');

const userRepository = new MongoUserRepository();

// 1. Estrategia de Google
passport.use(
    new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            let user = await userRepository.findByGoogleId(profile.id);
            
            if (user) {
                return done(null, user); // Usuario ya existe por Google ID
            }
            
            // Si no existe por Google ID, busca por email (para ver si es un usuario de formulario existente)
            user = await userRepository.findByEmail(profile.emails[0].value);
            
            if (user) {
                // Si ya existe por email (es un usuario de formulario), puedes decidir si enlazar las cuentas
                // Por simplicidad, si existe, lo dejamos así para no mezclar métodos de login
                // PERO si no tiene googleId, crearemos una nueva cuenta de Google (no es ideal, pero funciona)
            } 
            
            // Si el usuario NO existe, crea uno nuevo (registro)
            if (!user) {
                const newUserEntity = new UserEntity({
                    email: profile.emails[0].value,
                    googleId: profile.id,
                    name: profile.displayName,
                    // passwordHash será null
                });
                user = await userRepository.create(newUserEntity);
            }
            
            return done(null, user);
        } catch (error) {
            return done(error, false);
        }
    })
);

// 2. Serialización/Deserialización (necesario para las sesiones)
passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await userRepository.findById(id);
        done(null, user);
    } catch (error) {
        done(error, false);
    }
});

module.exports = passport;
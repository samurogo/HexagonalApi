const express = require('express');
const router = express.Router();


module.exports = (authController, passport) => {


  router.post('/register', (req, res) => authController.registerUser(req, res));


  router.post('/login', (req, res) => authController.loginUser(req, res));


  
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));


  router.get('/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => {
      
      res.json({ success: true, message: 'Google Login exitoso', user: req.user });
    }
  );


  return router;
};
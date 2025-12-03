const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware'); 

module.exports = (authController) => {
  router.post('/register', (req, res) => authController.register(req, res));
  router.post('/login', (req, res) => authController.login(req, res));
  router.get('/me', authMiddleware, (req, res) => authController.me(req, res));
  
  return router;
};

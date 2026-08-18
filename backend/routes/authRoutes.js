const express = require('express');
const controller = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { authLimiter } = require('../middleware/rateLimitMiddleware');
const validators = require('../validators/authValidators');

const router = express.Router();

router.post('/register', authLimiter, validators.register, validate, controller.register);
router.post('/login', authLimiter, validators.login, validate, controller.login);
router.post('/logout', controller.logout);
router.get('/me', authenticate, controller.me);

module.exports = router;

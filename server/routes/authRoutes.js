const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { register, login } = require('../controllers/authController');

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['reporter', 'rescuer']).withMessage('Role must be reporter or rescuer'),
  ],
  validate,
  register
);
router.post('/login', [body('email').isEmail().withMessage('Enter a valid email'), body('password').notEmpty().withMessage('Password is required')], validate, login);

module.exports = router;

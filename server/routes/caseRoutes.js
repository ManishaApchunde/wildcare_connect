const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, restrictTo } = require('../middleware/auth');
const c = require('../controllers/caseController');

router.use(protect);

router.post(
  '/',
  restrictTo('reporter'),
  [
    body('animalType').trim().notEmpty().withMessage('Animal type is required'),
    body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 500 }).withMessage('Description is too long (max 500)'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('urgency').optional().isIn(['Low', 'Medium', 'High']).withMessage('Urgency must be Low, Medium or High'),
    body('imageUrl').optional({ checkFalsy: true }).isURL().withMessage('Image must be a valid URL'),
  ],
  validate,
  c.createCase
);
router.get('/', c.getCases);
router.get('/mine', c.getMyCases); // keep above '/:id'
router.get('/:id', c.getCase);
router.patch('/:id/accept', restrictTo('rescuer'), c.acceptCase);
router.patch('/:id/status', restrictTo('rescuer'), [body('status').isIn(['Rescued', 'Released']).withMessage('Invalid status')], validate, c.updateStatus);

module.exports = router;

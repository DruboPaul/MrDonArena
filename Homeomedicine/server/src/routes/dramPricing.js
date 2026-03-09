const express = require('express');
const router = express.Router();
const dramPricingController = require('../controllers/dramPricingController');
// const { authenticate, authorize } = require('../middleware/auth'); // Add if auth is needed

router.get('/', dramPricingController.getAllDramPricing);
router.post('/', dramPricingController.upsertDramPricing);
router.delete('/:id', dramPricingController.deleteDramPricing);

module.exports = router;

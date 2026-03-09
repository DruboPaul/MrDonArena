const express = require('express');
const router = express.Router();
const medicineController = require('../controllers/medicineController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Public/Doctor routes (viewing medicines)
router.get('/', medicineController.getAllMedicines);
router.get('/search', medicineController.searchMedicines);
router.get('/potency-pricing', medicineController.getPotencyPricing);
router.get('/export/pdf', medicineController.generateCatalogPDF);
router.post('/export/selection-pdf', medicineController.generateSelectionPDF);

// Admin routes (medicine management)
router.post('/', authMiddleware, adminMiddleware, medicineController.createMedicine);
router.put('/:id', authMiddleware, adminMiddleware, medicineController.updateMedicine);
router.delete('/:id', authMiddleware, adminMiddleware, medicineController.deleteMedicine);
router.post('/bulk', authMiddleware, adminMiddleware, medicineController.bulkCreateMedicines);

// Potency pricing management (admin only)
router.put('/potency-pricing/:potency', authMiddleware, adminMiddleware, medicineController.updatePotencyPricing);

module.exports = router;

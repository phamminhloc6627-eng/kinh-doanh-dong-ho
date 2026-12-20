const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getTopSellingProducts } = require('../controllers/productController');
const { protect, adminOnly, staffOrAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', protect, staffOrAdmin, upload.single('image'), (req, res) => res.status(201).json({ url: `/uploads/${req.file.filename}` }));
router.route('/').get(getProducts).post(protect, staffOrAdmin, createProduct);

// API sản phẩm bán chạy trong 1 tháng
router.get('/top-selling', getTopSellingProducts);

router.route('/:id')
  .get(getProductById)
  .put(protect, staffOrAdmin, updateProduct)
  .delete(protect, adminOnly, deleteProduct);

router.use((error, _req, res, _next) => res.status(400).json({ message: error.message }));

module.exports = router;

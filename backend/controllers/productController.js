const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    // Nếu có truyền dữ liệu lên thì lấy, không thì tạo mẫu
    const { title, price, images, brand, category, stock, description, oldPrice } = req.body;
    
    const product = new Product({
      title: title || 'Đồng hồ mới',
      price: Number(price),
      images: Array.isArray(images) ? images : [],
      brand: brand || 'Thương hiệu',
      category: category || 'Nam',
      stock: Number(stock),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      description: description || 'Mô tả sản phẩm',
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Staff or Admin
const updateProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const { title, price, images, brand, category, stock, description, oldPrice } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      if (title !== undefined) product.title = title;
      if (price !== undefined) product.price = Number(price);
      if (images !== undefined) product.images = Array.isArray(images) ? images : [images];
      if (brand !== undefined) product.brand = brand;
      if (category !== undefined) product.category = category;
      if (stock !== undefined) product.stock = Number(stock);
      if (oldPrice !== undefined) product.oldPrice = oldPrice ? Number(oldPrice) : undefined;
      if (description !== undefined) product.description = description;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const product = await Product.findById(req.params.id);
    if (product) {
      await Product.deleteOne({ _id: product._id });
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy danh sách sản phẩm bán chạy trong 1 tháng
// @route   GET /api/products/top-selling
// @access  Public
const getTopSellingProducts = async (req, res) => {
  try {
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);

    // Lấy các đơn hàng không bị hủy trong vòng 30 ngày qua
    const orders = await Order.find({
      status: { $in: ['paid', 'shipping', 'completed', 'pending'] },
      createdAt: { $gte: oneMonthAgo },
    }).lean();

    // Gom nhóm số lượng bán theo productId
    const salesMap = new Map();
    for (const order of orders) {
      if (Array.isArray(order.items)) {
        for (const item of order.items) {
          const pId = String(item.productId);
          const current = salesMap.get(pId) || { soldCount: 0, totalRevenue: 0 };
          current.soldCount += Number(item.qty) || 1;
          current.totalRevenue += (Number(item.price) || 0) * (Number(item.qty) || 1);
          salesMap.set(pId, current);
        }
      }
    }

    // Lấy tất cả sản phẩm
    const allProducts = await Product.find({}).lean();

    // Gán soldCount và totalRevenue cho từng sản phẩm
    const productsWithSales = allProducts.map((p) => {
      const sales = salesMap.get(String(p._id)) || { soldCount: 0, totalRevenue: 0 };
      return {
        ...p,
        soldCount: sales.soldCount,
        soldRevenue: sales.totalRevenue,
      };
    });

    // Sắp xếp: Ưu tiên số lượng bán giảm dần, nếu bằng nhau thì theo giá
    productsWithSales.sort((a, b) => {
      if (b.soldCount !== a.soldCount) {
        return b.soldCount - a.soldCount;
      }
      return b.price - a.price;
    });

    // Trả về top 8 sản phẩm bán chạy nhất tháng
    res.json(productsWithSales.slice(0, 8));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getTopSellingProducts,
};

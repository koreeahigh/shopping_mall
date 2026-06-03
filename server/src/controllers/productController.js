const Product = require('../models/Product');

// GET /api/products — 전체 상품 목록 (페이지네이션)
// 쿼리 파라미터: ?page=1&limit=2
const getProducts = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 2);
    const skip  = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      Product.countDocuments(),
    ]);

    res.json({
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/products/:id — 상품 단건 조회
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/products — 상품 생성 (admin 전용)
const createProduct = async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }

    const existing = await Product.findOne({ sku: req.body.sku });
    if (existing) {
      return res.status(400).json({ message: '이미 존재하는 SKU입니다.' });
    }

    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/products/:id — 상품 수정 (admin 전용)
const updateProduct = async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }

    // SKU 변경 시 중복 확인
    if (req.body.sku) {
      const existing = await Product.findOne({ sku: req.body.sku, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({ message: '이미 존재하는 SKU입니다.' });
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/products/:id — 상품 삭제 (admin 전용)
const deleteProduct = async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    res.json({ message: '상품이 삭제되었습니다.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };

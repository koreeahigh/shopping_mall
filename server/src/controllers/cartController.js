const Cart = require('../models/Cart');
const Product = require('../models/Product');

// null / undefined / '' 을 모두 동일하게 비교
const eq = (a, b) => (a || '') === (b || '');

// 응답용 장바구니 포맷 (populate + total 계산)
const getCartWithTotal = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) return { items: [], total: 0 };

  // 삭제된 상품(product가 null)은 제외
  const validItems = cart.items.filter((item) => item.product != null);
  const total = validItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { items: validItems, total };
};

// GET /api/cart — 내 장바구니 조회
const getCart = async (req, res) => {
  try {
    const data = await getCartWithTotal(req.user.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/cart — 상품 추가
// body: { productId, quantity, size, color }
const addItem = async (req, res) => {
  try {
    const { productId, quantity = 1, size, color } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    const existingIdx = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId &&
        eq(item.size, size) &&
        eq(item.color, color)
    );

    if (existingIdx >= 0) {
      // 이미 담긴 상품이면 수량만 증가
      cart.items[existingIdx].quantity += quantity;
    } else {
      cart.items.push({ product: productId, price: product.price, quantity, size, color });
    }

    await cart.save();
    const data = await getCartWithTotal(req.user.id);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/cart/:productId — 수량 변경
// body: { quantity, size, color }
const updateItem = async (req, res) => {
  try {
    const { quantity, size, color } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: '수량은 1 이상이어야 합니다.' });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: '장바구니가 없습니다.' });

    const item = cart.items.find(
      (item) =>
        item.product.toString() === req.params.productId &&
        eq(item.size, size) &&
        eq(item.color, color)
    );
    if (!item) return res.status(404).json({ message: '해당 상품이 장바구니에 없습니다.' });

    item.quantity = quantity;
    await cart.save();

    const data = await getCartWithTotal(req.user.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/cart/:productId — 상품 제거
// query: ?size=S&color=블랙
const removeItem = async (req, res) => {
  try {
    const { size, color } = req.query;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: '장바구니가 없습니다.' });

    const before = cart.items.length;
    cart.items = cart.items.filter(
      (item) =>
        !(
          item.product.toString() === req.params.productId &&
          eq(item.size, size) &&
          eq(item.color, color)
        )
    );

    if (cart.items.length === before) {
      return res.status(404).json({ message: '해당 상품이 장바구니에 없습니다.' });
    }

    await cart.save();
    const data = await getCartWithTotal(req.user.id);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/cart — 장바구니 전체 비우기
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.json({ items: [], total: 0 });

    cart.items = [];
    await cart.save();
    res.json({ items: [], total: 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };

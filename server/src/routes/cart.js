const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
} = require('../controllers/cartController');

const router = express.Router();

// 모든 장바구니 라우트는 로그인 필요
router.use(authMiddleware);

router.get('/', getCart);           // 내 장바구니 조회
router.post('/', addItem);          // 상품 추가
router.put('/:productId', updateItem);     // 수량 변경
router.delete('/:productId', removeItem);  // 상품 제거
router.delete('/', clearCart);      // 장바구니 전체 비우기

module.exports = router;

const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  createOrder,
  verifyPayment,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');

const router = express.Router();

// 모든 주문 라우트는 로그인 필요
router.use(authMiddleware);

router.post('/', createOrder);                    // 주문 생성
router.post('/:id/verify', verifyPayment);        // 결제 검증
router.get('/', getOrders);                       // 주문 목록 조회
router.get('/:id', getOrderById);                 // 주문 상세 조회
router.put('/:id/status', updateOrderStatus);     // 주문 상태 변경 (admin)
router.delete('/:id', cancelOrder);               // 주문 취소

module.exports = router;

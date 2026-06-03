const axios = require('axios');
const Order = require('../models/Order');

// 주문 번호 생성: ORD-YYYYMMDD-랜덤5자리
const generateOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(10000 + Math.random() * 90000);
  return `ORD-${date}-${random}`;
};

// POST /api/orders — 주문 생성
// body: { items, shippingAddress, paymentMethod }
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: '주문 상품이 없습니다.' });
    }

    // 중복 주문 체크: 5분 이내 동일 유저의 미결제 주문이 있으면 차단
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const duplicateOrder = await Order.findOne({
      user: req.user.id,
      paymentStatus: 'pending',
      createdAt: { $gte: fiveMinutesAgo },
    });
    if (duplicateOrder) {
      return res.status(409).json({ message: '이미 진행 중인 주문이 있습니다. 잠시 후 다시 시도해주세요.' });
    }

    const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = itemsTotal >= 50000 ? 0 : 3000;
    const totalAmount = itemsTotal + shippingFee;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user.id,
      items,
      itemsTotal,
      shippingFee,
      totalAmount,
      shippingAddress,
      paymentMethod,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/orders/:id/verify — 결제 검증
// body: { paymentId }
const verifyPayment = async (req, res) => {
  try {
    const { paymentId } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: '접근 권한이 없습니다.' });
    }
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({ message: '이미 결제 완료된 주문입니다.' });
    }

    // 포트원 V2 API로 결제 정보 조회
    const portoneRes = await axios.get(
      `https://api.portone.io/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `PortOne ${process.env.PORTONE_API_SECRET}`,
        },
      }
    );

    const payment = portoneRes.data;

    // 결제 상태 검증
    if (payment.status !== 'PAID') {
      return res.status(400).json({ message: `결제가 완료되지 않았습니다. (상태: ${payment.status})` });
    }

    // 결제 금액 검증 (위변조 방지)
    if (payment.amount.total !== order.totalAmount) {
      await Order.findByIdAndUpdate(req.params.id, { paymentStatus: 'failed', status: '취소' });
      return res.status(400).json({ message: '결제 금액이 일치하지 않습니다.' });
    }

    // 검증 통과 → 주문 상태 업데이트
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: 'paid', status: '결제완료', paidAt: new Date() },
      { new: true }
    );

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders — 주문 목록 조회
// 일반 유저: 본인 주문만 / admin: 전체 주문
const getOrders = async (req, res) => {
  try {
    const filter = req.user.user_type === 'admin' ? {} : { user: req.user.id };

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/:id — 주문 상세 조회 (본인 or admin)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });

    const isOwner = order.user.toString() === req.user.id;
    const isAdmin = req.user.user_type === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: '접근 권한이 없습니다.' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/orders/:id/status — 주문 상태 변경 (admin만)
// body: { status }
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/orders/:id — 주문 취소 (본인만, 주문완료 상태일 때만)
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: '주문을 찾을 수 없습니다.' });

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: '접근 권한이 없습니다.' });
    }
    if (order.status !== '주문완료') {
      return res.status(400).json({ message: '주문완료 상태에서만 취소할 수 있습니다.' });
    }

    order.status = '취소';
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOrder, verifyPayment, getOrders, getOrderById, updateOrderStatus, cancelOrder };

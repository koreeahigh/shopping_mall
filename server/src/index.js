require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// DB 연결
connectDB();

// 미들웨어
// CLIENT_URL이 설정되면 해당 출처만 허용, 없으면 전체 허용(개발/데모용)
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// 라우터
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));

// 헬스체크
app.get('/', (req, res) => {
  res.json({ message: 'Shopping Mall API Server is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

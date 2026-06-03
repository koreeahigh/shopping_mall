const bcrypt = require('bcryptjs');
const User = require('../models/User');

// 전체 유저 목록 (admin 전용)
const getUsers = async (req, res) => {
  try {
    if (req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 특정 유저 조회
const getUserById = async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 유저 생성
const createUser = async (req, res) => {
  try {
    const { email, name, password, user_type, address } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: '이미 존재하는 이메일입니다.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, name, password: hashedPassword, user_type, address });

    const { password: _, ...userWithoutPassword } = user.toObject();
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 유저 정보 수정
const updateUser = async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }

    const { password, ...updateData } = req.body;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 유저 삭제
const deleteUser = async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.user_type !== 'admin') {
      return res.status(403).json({ message: '권한이 없습니다.' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: '유저를 찾을 수 없습니다.' });
    res.json({ message: '유저가 삭제되었습니다.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };

const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { AppError } = require('../middleware/errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'SECRET_KEY';

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Nama, email, dan password wajib diisi.', 400));
    }

    if (password.length < 8) {
      return next(new AppError('Password minimal harus terdiri dari 8 karakter.', 400));
    }

    const cleanEmail = email.trim();
    const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUser.length > 0) {
      return next(
        new AppError('Email sudah terdaftar. Gunakan email lain.', 400, {
          errorCode: 'DUPLICATE_EMAIL',
          isDuplicate: true
        })
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = 'employee';

    await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), cleanEmail, hashedPassword, userRole]
    );

    return res.status(201).json({ code: 201, message: 'Registrasi berhasil!' });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email dan password wajib diisi.', 400));
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email.trim()]);
    if (users.length === 0) {
      return next(new AppError('Email atau password salah.', 401));
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return next(new AppError('Email atau password salah.', 401));
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    return res.status(200).json({
      code: 200,
      message: 'Login berhasil!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return next(new AppError('Email dan password baru wajib diisi.', 400));
    }

    if (newPassword.length < 8) {
      return next(new AppError('Password baru minimal harus terdiri dari 8 karakter.', 400));
    }

    const cleanEmail = email.trim();
    const [users] = await db.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (users.length === 0) {
      return next(new AppError('Email tidak ditemukan di sistem.', 404));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [hashedPassword, cleanEmail]);

    return res.status(200).json({
      code: 200,
      message: 'Password berhasil direset! Silakan login dengan password baru.'
    });
  } catch (error) {
    next(error);
  }
};
const db = require('../config/db');
const { sanitizeText } = require('../utils/sanitizer');
const { AppError } = require('../middleware/errorHandler');

exports.getCategories = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
    res.json({ code: 200, data: rows });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const cleanName = sanitizeText(req.body.name, 100);
    const cleanDesc = req.body.description ? sanitizeText(req.body.description, 255) : null;

    if (!cleanName) {
      return next(new AppError('Nama kategori wajib diisi', 400));
    }

    const [existing] = await db.query(
      'SELECT id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [cleanName]
    );
    if (existing.length > 0) {
      return next(
        new AppError('Nama kategori sudah terdaftar.', 400, {
          errorCode: 'DUPLICATE_CATEGORY',
          isDuplicate: true
        })
      );
    }

    const [result] = await db.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [cleanName, cleanDesc]
    );

    return res.status(201).json({
      code: 201,
      message: 'Kategori berhasil dibuat',
      data: { id: result.insertId, name: cleanName, description: cleanDesc }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return next(new AppError('ID Kategori tidak valid', 400));
    }

    const cleanName = sanitizeText(req.body.name, 100);
    const cleanDesc = req.body.description ? sanitizeText(req.body.description, 255) : null;

    if (!cleanName) {
      return next(new AppError('Nama kategori wajib diisi', 400));
    }

    const [existing] = await db.query(
      'SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND id != ? LIMIT 1',
      [cleanName, categoryId]
    );
    if (existing.length > 0) {
      return next(
        new AppError('Nama kategori sudah digunakan oleh kategori lain.', 400, {
          errorCode: 'DUPLICATE_CATEGORY',
          isDuplicate: true
        })
      );
    }

    const [result] = await db.query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [cleanName, cleanDesc, categoryId]
    );
    if (result.affectedRows === 0) {
      return next(new AppError('Kategori tidak ditemukan', 404));
    }

    return res.json({ code: 200, message: 'Kategori berhasil diperbarui' });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return next(new AppError('ID Kategori tidak valid', 400));
    }

    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [categoryId]);
    if (result.affectedRows === 0) {
      return next(new AppError('Kategori tidak ditemukan', 404));
    }

    res.json({ code: 200, message: 'Kategori berhasil dihapus' });
  } catch (error) {
    next(error);
  }
};
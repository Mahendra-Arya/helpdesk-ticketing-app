const db = require('../config/db');
const { getIO } = require('../socket/socketHandler');
const { sanitizeText } = require('../utils/sanitizer');
const { AppError } = require('../middleware/errorHandler');

exports.getComments = async (req, res, next) => {
  const ticket_id = parseInt(req.params.id, 10);
  if (isNaN(ticket_id)) {
    return next(new AppError('ID Tiket tidak valid', 400));
  }

  try {
    const [tickets] = await db.query('SELECT user_id FROM tickets WHERE id = ?', [ticket_id]);
    if (tickets.length === 0) {
      return next(new AppError('Tiket tidak ditemukan', 404));
    }

    if (req.user.role === 'employee' && Number(tickets[0].user_id) !== Number(req.user.id)) {
      return next(new AppError('Akses ditolak ke komentar tiket ini', 403));
    }

    const sql = `
      SELECT ticket_comments.*, users.name as user_name, users.role as user_role
      FROM ticket_comments 
      JOIN users ON ticket_comments.user_id = users.id 
      WHERE ticket_id = ? 
      ORDER BY created_at ASC
    `;
    const [comments] = await db.query(sql, [ticket_id]);

    res.json(comments);
  } catch (error) {
    next(error);
  }
};

exports.createComment = async (req, res, next) => {
  const ticket_id = parseInt(req.params.id, 10);
  if (isNaN(ticket_id)) {
    return next(new AppError('ID Tiket tidak valid', 400));
  }

  const cleanComment = sanitizeText(req.body.comment, 2000);
  const user_id = req.user.id;
  const attachment = req.file ? req.file.filename : null;

  if (!cleanComment && !attachment) {
    return next(new AppError('Pesan atau lampiran tidak boleh kosong', 400));
  }

  try {
    const [tickets] = await db.query('SELECT user_id, title FROM tickets WHERE id = ?', [ticket_id]);
    if (tickets.length === 0) {
      return next(new AppError('Tiket tidak ditemukan', 404));
    }

    const ticketOwnerId = tickets[0].user_id;
    const ticketTitle = tickets[0].title;

    if (req.user.role === 'employee' && Number(ticketOwnerId) !== Number(user_id)) {
      return next(new AppError('Akses ditolak: Tidak bisa berkomentar di tiket milik orang lain', 403));
    }

    const [result] = await db.query(
      'INSERT INTO ticket_comments (ticket_id, user_id, comment, attachment, created_at) VALUES (?, ?, ?, ?, NOW())',
      [ticket_id, user_id, cleanComment, attachment]
    );

    const [newCommentRows] = await db.query(`
      SELECT ticket_comments.*, users.name as user_name, users.role as user_role 
      FROM ticket_comments 
      JOIN users ON ticket_comments.user_id = users.id 
      WHERE ticket_comments.id = ?
    `, [result.insertId]);

    const newComment = { ...newCommentRows[0], ticket_title: ticketTitle };

    const io = getIO();
    if (io) {
      io.to('admins').to(`user:${ticketOwnerId}`).emit('comment:created', newComment);
    }

    res.status(201).json({ code: 201, message: 'Komentar terkirim', comment: newComment });
  } catch (error) {
    next(error);
  }
};
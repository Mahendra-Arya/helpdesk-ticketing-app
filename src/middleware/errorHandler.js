const multer = require('multer');

class AppError extends Error {
  constructor(message, statusCode = 400, options = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = options.errorCode || null;
    this.isDuplicate = Boolean(options.isDuplicate);
    this.exposeMessage = options.exposeMessage !== undefined ? options.exposeMessage : true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const initProcessErrorHandlers = () => {
  process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err.name, err.message, err.stack);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('UNHANDLED REJECTION:', reason);
  });
};

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Endpoint API tidak ditemukan: ${req.method} ${req.originalUrl}`, 404));
};

const globalErrorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error('Server Error Catch:', err.stack || err);

  let statusCode = Number(err.statusCode || err.status) || 500;
  let message = err.message || 'Terjadi kesalahan internal server';

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && statusCode === 400)) {
    statusCode = 400;
    message = 'Format JSON pada body permintaan tidak valid.';
  } else if (err instanceof multer.MulterError || err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Gagal mengunggah file: Ukuran file melebihi batas maksimal (5MB).';
    } else {
      message = message.startsWith('Gagal mengunggah file:')
        ? message
        : `Gagal mengunggah file: ${message}`;
    }
  } else if (typeof message === 'string' && message.includes('Format file tidak didukung')) {
    statusCode = 400;
  }

  if (err.code === 'ER_DUP_ENTRY' || err.isDuplicate) {
    statusCode = 400;
    message = 'Data duplikat terdeteksi di database.';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 400;
    message = 'Operasi gagal: Kategori atau data relasi terkait tidak valid/sedang digunakan.';
  } else if (err.code === 'ER_DATA_TOO_LONG' || err.code === 'ER_TRUNCATED_WRONG_VALUE') {
    statusCode = 400;
    message = 'Format atau panjang data tidak sesuai dengan struktur database.';
  } else if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    statusCode = 503;
    message = 'Koneksi ke database terputus. Silakan coba beberapa saat lagi.';
  }

  if (![400, 401, 403, 404, 500, 503].includes(statusCode)) {
    statusCode = statusCode >= 400 && statusCode < 500 ? 400 : 500;
  }

  if (statusCode === 500 && !err.exposeMessage) {
    message = 'Terjadi kesalahan internal server.';
  }

  return res.status(statusCode).json({
    code: statusCode,
    message
  });
};

module.exports = {
  AppError,
  initProcessErrorHandlers,
  notFoundHandler,
  globalErrorHandler
};
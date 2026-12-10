class AppError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.isOperational = true;
  }
}

AppError.badRequest = (m, e) => new AppError(400, m, e);
AppError.unauthorized = (m = 'Authentication required') => new AppError(401, m);
AppError.forbidden = (m = 'You do not have permission to do that') => new AppError(403, m);
AppError.notFound = (m = 'Resource not found') => new AppError(404, m);
AppError.conflict = (m) => new AppError(409, m);

module.exports = AppError;

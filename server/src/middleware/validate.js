const AppError = require('../utils/AppError');

// validate(schema, 'body' | 'query' | 'params'); parsed values land on req.valid[source]
// (Express 5 makes req.query read-only, so we never mutate it.)
module.exports =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(AppError.badRequest('Validation failed', errors));
    }
    req.valid = req.valid || {};
    req.valid[source] = result.data;
    return next();
  };

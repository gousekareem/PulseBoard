// Strips keys beginning with "$" or containing "." from body/params/query objects
// to block NoSQL operator injection ({"email": {"$gt": ""}}).
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) delete value[key];
      else value[key] = clean(value[key]);
    }
  }
  return value;
}

module.exports = (req, _res, next) => {
  clean(req.body);
  clean(req.params);
  // req.query is a getter in Express 5; clean a copy and re-expose it.
  const q = clean(JSON.parse(JSON.stringify(req.query || {})));
  Object.defineProperty(req, 'query', { value: q, writable: true, configurable: true });
  next();
};

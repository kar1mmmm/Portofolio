export function maskEmail(email = '') {
  const [local, domain] = String(email).split('@');
  if (!local || !domain) return '***';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    // Hanya catat metadata request aman — dilarang mencatat body, token, atau isi pesan
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${durationMs}ms`
    );
  });
  return next();
}

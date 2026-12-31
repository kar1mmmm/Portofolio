/**
 * Enforce strict no-store cache headers and suppress ETag generation on sensitive routes.
 */
export function noStoreHeaders(_req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');

  const originalSetHeader = res.setHeader.bind(res);
  res.setHeader = (name, value) => {
    if (String(name).toLowerCase() === 'etag') {
      return res;
    }
    return originalSetHeader(name, value);
  };

  return next();
}

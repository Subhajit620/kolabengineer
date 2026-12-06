import jwt from 'jsonwebtoken';

let warnedWeakSecret = false;

const JWT_SECRET = () => {
  const secret = process.env.JWT_SECRET?.trim() || 'kolab_engineers_dev_secret';
  if (
    !warnedWeakSecret &&
    (secret.length < 24 || secret.includes('change_me') || secret === 'kolab_engineers_dev_secret')
  ) {
    warnedWeakSecret = true;
    console.warn(
      '[Security] Weak or default JWT_SECRET detected in server/.env. Set a random 32+ character secret before deploying to production.'
    );
  }
  return secret;
};

const JWT_VERIFY_OPTIONS = { algorithms: ['HS256'] };

export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id?.toString() || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET(),
    { algorithm: 'HS256', expiresIn: '24h' }
  );

export const optionalAuth = (req, _res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.slice(7).trim(), JWT_SECRET(), JWT_VERIFY_OPTIONS);
    } catch {
      req.user = null;
    }
  }
  next();
};

export const protect = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  try {
    req.user = jwt.verify(header.slice(7).trim(), JWT_SECRET(), JWT_VERIFY_OPTIONS);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access restricted. Administrators only.' });
  }
  return next();
};

let joseModule;
let keys;

// jose is an ES module, so a CommonJS project loads it with dynamic import().
async function getJose() {
  joseModule ??= await import('jose');
  return joseModule;
}

async function getKeys() {
  const { createRemoteJWKSet } = await getJose();
  keys ??= createRemoteJWKSet(
    new URL(`https://login.microsoftonline.com/${process.env.TENANT_ID}/discovery/v2.0/keys`)
  );
  return keys;
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'missing_token' });

  try {
    const { jwtVerify } = await getJose();
    const { payload } = await jwtVerify(token, await getKeys(), {
      issuer: `https://login.microsoftonline.com/${process.env.TENANT_ID}/v2.0`,
      audience: process.env.API_CLIENT_ID,
      algorithms: ['RS256'],
      clockTolerance: 30,
    });

    const scopes = (payload.scp || '').split(' ');
    if (!scopes.includes('access_as_user')) {
      return res.status(403).json({ error: 'missing_scope' });
    }

    req.user = {
      id: payload.oid,
      name: payload.name,
      username: payload.preferred_username,
      roles: payload.roles || [],
    };
    next();
  } catch (err) {
    // The real reason goes to your log. The caller learns as little as possible.
    console.warn('Token rejected:', err.code || err.message);
    res.status(401).json({ error: 'invalid_token' });
  }
}

const requireRole = (role) => (req, res, next) =>
  req.user.roles.includes(role)
    ? next()
    : res.status(403).json({ error: 'forbidden' });

module.exports = { requireAuth, requireRole };
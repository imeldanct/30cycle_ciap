const levels = ['error', 'warn', 'info', 'debug'];

function log(level, msg, meta) {
  if (process.env.NODE_ENV === 'test' && level === 'debug') return;
  const line = { ts: new Date().toISOString(), level, msg };
  if (meta !== undefined) line.meta = meta;
  // Never log secrets
  const out = JSON.stringify(line);
  if (level === 'error') console.error(out);
  else if (level === 'warn') console.warn(out);
  else console.log(out);
}

module.exports = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};

/** Central env with fallbacks (||) so missing vars degrade to safe defaults where possible. */

const DEFAULT_BACKEND_PORT = 5000;
const DEFAULT_MYSQL_PORT = 3306;

function parsePort(raw, fallback) {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const env = {
  port: parsePort(
    process.env.PORT || process.env.SFMS_BACKEND_PORT,
    DEFAULT_BACKEND_PORT
  ),
  mysql: {
    host: process.env.MYSQL_HOST?.trim() || '127.0.0.1',
    port: parsePort(process.env.MYSQL_PORT, DEFAULT_MYSQL_PORT),
    user: process.env.MYSQL_USER?.trim() || 'root',
    password: process.env.MYSQL_PASSWORD ?? '',
    database: process.env.MYSQL_DATABASE?.trim() || 'sfms',
  },
  jwtSecret:
    process.env.JWT_SECRET?.trim() ||
    process.env.JWT_INGUFU?.trim() ||
    '',
  nodeEnv: process.env.NODE_ENV || 'development',
};

export function requireMySqlConfig() {
  if (!env.mysql.user || !env.mysql.database) {
    console.error(
      'Missing MySQL configuration. Set MYSQL_USER and MYSQL_DATABASE in .env'
    );
    process.exit(1);
  }
  return env.mysql;
}

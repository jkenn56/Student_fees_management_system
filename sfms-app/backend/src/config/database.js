import mysql from 'mysql2/promise';

let pool;

export function createPool(config) {
  pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true,
    dateStrings: true,
  });
  return pool;
}

export function db() {
  if (!pool) {
    throw new Error('Database pool has not been initialized');
  }
  return pool;
}

export async function connectMySql(config) {
  const databaseName = config.database;
  const bootstrap = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    waitForConnections: true,
    connectionLimit: 1,
  });

  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\`
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci`
  );
  await bootstrap.end();

  createPool(config);
  await db().query('SELECT 1');
  await initializeSchema();
  return db();
}

async function initializeSchema() {
  await db().query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'staff') NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY users_email_unique (email)
    ) ENGINE=InnoDB
  `);

  await db().query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      full_name VARCHAR(160) NOT NULL,
      class_name VARCHAR(80) NOT NULL,
      parent_phone VARCHAR(40) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB
  `);

  await db().query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      student_id INT UNSIGNED NOT NULL,
      amount DECIMAL(12, 2) NOT NULL,
      payment_date DATE NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY payments_student_id_index (student_id),
      KEY payments_payment_date_index (payment_date),
      CONSTRAINT payments_student_id_fk
        FOREIGN KEY (student_id)
        REFERENCES students (id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);
}

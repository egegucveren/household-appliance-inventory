import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'household_inventory',
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10
};

if (process.env.DB_SOCKET_PATH) {
  dbConfig.socketPath = process.env.DB_SOCKET_PATH;
}

const globalForPool = globalThis;

// Reuses a single MySQL connection pool so Next.js API routes stay efficient in development.
const pool = globalForPool.householdInventoryPool || mysql.createPool(dbConfig);

if (process.env.NODE_ENV !== 'production') {
  globalForPool.householdInventoryPool = pool;
}

export default pool;

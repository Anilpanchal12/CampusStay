const { Sequelize } = require('sequelize');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Copy .env.example to .env and configure PostgreSQL.');
}

const useSsl = process.env.DATABASE_SSL === 'true';

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' && process.env.SQL_LOGGING === 'true' ? console.log : false,
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  pool: {
    max: Number(process.env.DB_POOL_MAX || 10),
    min: Number(process.env.DB_POOL_MIN || 0),
    acquire: Number(process.env.DB_POOL_ACQUIRE_MS || 30000),
    idle: Number(process.env.DB_POOL_IDLE_MS || 10000)
  },
  define: {
    underscored: true,
    freezeTableName: true
  }
});

async function ensureCircularForeignKey() {
  await sequelize.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'users_previous_bed_id_fkey'
      ) THEN
        ALTER TABLE users
          ADD CONSTRAINT users_previous_bed_id_fkey
          FOREIGN KEY (previous_bed_id) REFERENCES beds(id)
          ON UPDATE CASCADE ON DELETE SET NULL;
      END IF;
    END $$;
  `);
}

async function syncDatabase() {
  await sequelize.sync();
  await ensureCircularForeignKey();
}

async function connectDatabase({ sync = process.env.DB_SYNC === 'true' } = {}) {
  await sequelize.authenticate();
  if (sync) {
    await syncDatabase();
  }
}

module.exports = { sequelize, connectDatabase, syncDatabase };

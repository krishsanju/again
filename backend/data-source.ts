import 'dotenv/config';
import { DataSource } from 'typeorm';

// This data source is used by the TypeORM CLI for running migrations.
const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [], // Add entity classes here in the future
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'typeorm_migrations',
});

export default dataSource;
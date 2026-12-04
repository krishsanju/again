import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from './src/users/user.entity';
import { Profile } from './src/profile/profile.entity';
import { Message } from './src/chat/message.entity';

// This data source is used by the TypeORM CLI for running migrations.
const dataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Profile, Message], // Add entity classes here in the future
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'typeorm_migrations',
});

export default dataSource;
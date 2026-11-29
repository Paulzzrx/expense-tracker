import { env } from '../config/env';
import { getDb } from './connection';

// Opening the connection applies schema.sql (CREATE TABLE IF NOT EXISTS)
getDb();
console.log(`Database ready at ${env.dbPath}`);

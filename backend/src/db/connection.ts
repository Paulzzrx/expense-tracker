import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env';

let db: DatabaseSync | null = null;

// Returns a single shared connection. The schema is applied the first time.
export function getDb(): DatabaseSync {
  if (db) return db;

  if (env.dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(env.dbPath), { recursive: true });
  }

  db = new DatabaseSync(env.dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  runMigrations(db);
  return db;
}

function runMigrations(database: DatabaseSync): void {
  // This path works from src/db (dev) and from dist/db (after build)
  const schemaPath = path.join(__dirname, '..', '..', 'src', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  database.exec(schema);
}

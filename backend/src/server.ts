import { createApp } from './app';
import { env } from './config/env';
import { getDb } from './db/connection';

getDb(); // opens the database and applies the schema

const app = createApp();

app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { build } from 'vite';

const frontend = fileURLToPath(new URL('../frontend/', import.meta.url));
const backend = fileURLToPath(new URL('../backend/', import.meta.url));
const port = process.env.DEMO_PORT || '4000';
let mongo;
let server;

try {
  console.log('Starting a temporary MongoDB. The first run may download MongoDB.');
  mongo = await MongoMemoryServer.create({
    binary: { version: '7.0.24' },
    instance: {
      ip: '127.0.0.1', dbName: 'medislot',
      args: ['--setParameter', 'diagnosticDataCollectionEnabled=false'],
    },
  });
  const mongoUri = mongo.getUri('medislot');
  const password = process.env.DEMO_PASSWORD || randomBytes(8).toString('hex');
  const env = {
    ...process.env, MONGO_URI: mongoUri, JWT_SECRET: randomBytes(32).toString('hex'),
    PORT: port, DEMO_PASSWORD: password, SERVE_FRONTEND: '1',
  };
  const seed = spawn(process.execPath, ['seed.js'], { cwd: backend, env, stdio: 'inherit' });
  const [seedCode] = await once(seed, 'exit');
  if (seedCode !== 0) throw new Error('Could not add the demo data.');

  process.env.VITE_API_URL = '/api/v1';
  await build({ root: frontend, emptyOutDir: true });

  console.log(`Open http://127.0.0.1:${port} in your browser.`);
  console.log('Patient email: patient@example.test');
  console.log('Doctor email: doctor@example.test');
  console.log(`Password for both: ${password}`);
  console.log(`Temporary MongoDB URL (for Compass): ${mongoUri}`);
  console.log('Press Ctrl+C to stop the demo.');

  server = spawn(process.execPath, ['server.js'], { cwd: backend, env, stdio: 'inherit' });
  const exited = once(server, 'exit');
  const stop = () => server.kill('SIGTERM');
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  const [exitCode] = await exited;
  process.exitCode = exitCode ?? 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongo?.stop();
}

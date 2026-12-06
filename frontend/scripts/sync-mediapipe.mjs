import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcWasmDir = path.join(rootDir, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm');
const destWasmDir = path.join(rootDir, 'public', 'mediapipe', 'wasm');

if (fs.existsSync(srcWasmDir)) {
  fs.mkdirSync(destWasmDir, { recursive: true });
  for (const file of fs.readdirSync(srcWasmDir)) {
    fs.copyFileSync(path.join(srcWasmDir, file), path.join(destWasmDir, file));
  }
  console.log(`Synced MediaPipe WASM assets to ${destWasmDir}`);
} else {
  console.warn('MediaPipe WASM source directory not found; skipping sync.');
}

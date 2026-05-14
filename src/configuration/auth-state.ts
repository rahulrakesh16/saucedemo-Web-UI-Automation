import * as fs from 'fs';
import * as path from 'path';

const AUTH_DIR = path.resolve('.auth');

export const AUTH_FILES = {
  STANDARD_USER: path.resolve(AUTH_DIR, 'standard-user.json'),
  PROBLEM_USER: path.resolve(AUTH_DIR, 'problem-user.json'),
  PERFORMANCE_USER: path.resolve(AUTH_DIR, 'performance-glitch-user.json'),
} as const;

export function ensureAuthDir(): void {
  if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
  }
}

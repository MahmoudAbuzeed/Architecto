import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const CONFIG_DIR = path.join(os.homedir(), '.architecto');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

interface Config {
  token?: string;
  apiUrl?: string;
}

function ensureConfigDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

export function readConfig(): Config {
  ensureConfigDir();
  if (!fs.existsSync(CONFIG_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

export function writeConfig(config: Config) {
  ensureConfigDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function getToken(): string | null {
  // Support ARCHITECTO_TOKEN env var for CI/CD environments
  const envToken = process.env.ARCHITECTO_TOKEN;
  if (envToken) return envToken;
  const config = readConfig();
  return config.token ?? null;
}

export function getApiUrl(): string {
  // Support ARCHITECTO_API_URL env var for CI/CD environments
  const envUrl = process.env.ARCHITECTO_API_URL;
  if (envUrl) return envUrl;
  const config = readConfig();
  return config.apiUrl ?? 'https://architecto.dev/api';
}

export function saveLogin(token: string, apiUrl?: string) {
  const config = readConfig();
  config.token = token;
  if (apiUrl) config.apiUrl = apiUrl;
  writeConfig(config);
}

export function clearLogin() {
  const config = readConfig();
  delete config.token;
  writeConfig(config);
}

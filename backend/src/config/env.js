import 'dotenv/config';
import { loadEnv } from './loadEnv.js';

export { loadEnv };
export const env = loadEnv();

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL || 'https://fndvueiqzcyitucjfpyo.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || 'sb_secret_ElqQjxZBJ-Ievp1PR8ZEYQ_BhxSGFH8';

export const supabase = createClient(supabaseUrl, supabaseKey);
export default supabase;

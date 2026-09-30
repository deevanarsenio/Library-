import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY;

console.log('Testing Supabase connection...');
console.log('URL:', supabaseUrl);
console.log('Key prefix:', supabaseKey ? supabaseKey.substring(0, 15) + '...' : 'none');

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  const tables = ['buku', 'student', 'peminjaman', 'log'];
  const results = {};

  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      if (error) {
        results[table] = { status: 'error', message: error.message, code: error.code };
      } else {
        results[table] = { status: 'ok', count: data.length };
      }
    } catch (e) {
      results[table] = { status: 'exception', error: e.message };
    }
  }

  console.log('Table verification results:', JSON.stringify(results, null, 2));
}

testConnection();

#!/usr/bin/env node

/**
 * Apply P-02 migrations using Supabase service role key
 * This script executes SQL statements from APPLY_P02_MIGRATIONS.sql
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const SUPABASE_URL = 'https://blkzkhwswxfjkfxarvzu.supabase.co';
const SERVICE_ROLE_KEY = 'sbp_895392cfdb7df78857a1fc250d12cc6753c97430';

// Create Supabase client with service role (bypasses RLS)
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log('🚀 Starting P-02 migration application...\n');

// Read SQL file
const sqlContent = readFileSync('./APPLY_P02_MIGRATIONS.sql', 'utf-8');

// Split into individual statements (simple split on semicolon)
const statements = sqlContent
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

console.log(`📄 Found ${statements.length} SQL statements to execute\n`);

// Execute each statement
let successCount = 0;
let errorCount = 0;

for (let i = 0; i < statements.length; i++) {
  const statement = statements[i];

  // Skip comments and empty statements
  if (statement.startsWith('--') || statement.length === 0) {
    continue;
  }

  // Log statement (first 100 chars)
  const preview = statement.substring(0, 100).replace(/\s+/g, ' ');
  console.log(`[${i + 1}/${statements.length}] Executing: ${preview}...`);

  try {
    // Execute via RPC (requires a helper function in Supabase)
    // Note: This won't work without a custom RPC function
    // Better approach: use Supabase Dashboard SQL Editor

    console.log('⚠️  Cannot execute DDL via REST API\n');
    break;
  } catch (error) {
    console.error(`❌ Error: ${error.message}\n`);
    errorCount++;
  }
}

console.log('\n' + '='.repeat(60));
console.log('⚠️  IMPORTANT: REST API cannot execute DDL statements');
console.log('='.repeat(60));
console.log('\nPlease apply migrations manually:');
console.log('1. Open Supabase Dashboard SQL Editor:');
console.log('   https://supabase.com/dashboard/project/blkzkhwswxfjkfxarvzu/sql/new');
console.log('\n2. Copy entire content from: APPLY_P02_MIGRATIONS.sql');
console.log('\n3. Paste into SQL Editor and click "Run"');
console.log('\n4. Verify tables created:');
console.log('   - employees');
console.log('   - work_logs');
console.log('   - project_photos');
console.log('   - Storage bucket: project-photos\n');

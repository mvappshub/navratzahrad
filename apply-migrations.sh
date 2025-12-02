#!/bin/bash

# Apply P-02 migrations using Supabase REST API
# Project: blkzkhwswxfjkfxarvzu (from .env)

PROJECT_URL="https://blkzkhwswxfjkfxarvzu.supabase.co"
SERVICE_ROLE_KEY="sbp_895392cfdb7df78857a1fc250d12cc6753c97430"

echo "Applying P-02 migrations to $PROJECT_URL..."

# Read SQL file
SQL_CONTENT=$(cat APPLY_P02_MIGRATIONS.sql)

# Execute SQL via REST API (using database functions endpoint)
# Note: This requires creating a temporary RPC function or using psql directly

echo "⚠️  REST API cannot execute DDL statements directly."
echo ""
echo "Please apply migrations manually:"
echo "1. Open: https://supabase.com/dashboard/project/blkzkhwswxfjkfxarvzu/sql/new"
echo "2. Copy content from: APPLY_P02_MIGRATIONS.sql"
echo "3. Paste and click 'Run'"
echo ""
echo "Or use psql with database password:"
echo "psql postgresql://postgres:[PASSWORD]@db.blkzkhwswxfjkfxarvzu.supabase.com:5432/postgres -f APPLY_P02_MIGRATIONS.sql"

@echo off
REM ============================================================================
REM P-02 Deployment Script for Windows
REM ============================================================================

echo.
echo ============================================================================
echo P-02 MVP Deployment
echo ============================================================================
echo.

echo Step 1: Checking Supabase CLI authentication...
echo.

npx supabase projects list >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Supabase CLI is not authenticated.
    echo.
    echo Please run: npx supabase login
    echo Then re-run this script.
    echo.
    pause
    exit /b 1
)

echo [OK] Supabase CLI is authenticated.
echo.

echo ============================================================================
echo Step 2: Apply SQL migrations manually
echo ============================================================================
echo.
echo Please follow these steps:
echo.
echo 1. Open: https://supabase.com/dashboard/project/bdaksvebilntrsmammtg/sql/new
echo 2. Open file: APPLY_P02_MIGRATIONS.sql
echo 3. Copy entire content
echo 4. Paste into Supabase SQL Editor
echo 5. Click "Run"
echo.
echo Press any key when migrations are applied...
pause >nul
echo.

echo ============================================================================
echo Step 3: Regenerate TypeScript types
echo ============================================================================
echo.

echo Regenerating types from Supabase...
npx supabase gen types typescript --project-id bdaksvebilntrsmammtg > src\integrations\supabase\types.ts

if %errorlevel% neq 0 (
    echo [ERROR] Failed to regenerate types.
    echo.
    pause
    exit /b 1
)

echo [OK] Types regenerated successfully.
echo.

echo ============================================================================
echo Step 4: Restart dev server
echo ============================================================================
echo.
echo Please restart your dev server:
echo   - Stop current server (Ctrl+C)
echo   - Run: npm run dev
echo.

echo ============================================================================
echo [SUCCESS] P-02 deployment complete!
echo ============================================================================
echo.
echo Next steps:
echo - Follow TESTING_P02.md checklist to verify functionality
echo - Test hooks in browser console
echo - Verify Storage bucket in Supabase Dashboard
echo.
pause

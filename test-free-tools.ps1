# Collably Free Tools - Test Script
# Run this to test the new free tools features

Write-Host "🧪 Testing Collably Free Tools" -ForegroundColor Green
Write-Host ""

# Navigate to frontend
Set-Location frontend

Write-Host "📦 Installing dependencies (if needed)..." -ForegroundColor Cyan
npm install

Write-Host ""
Write-Host "✅ Running Vitest unit tests for rate calculator..." -ForegroundColor Cyan
npm run test -- lib/calculate-rate.test.ts

Write-Host ""
Write-Host "🎭 Running Playwright E2E test for pitch templates..." -ForegroundColor Cyan
Write-Host "(Make sure dev server is running on localhost:3000)" -ForegroundColor Yellow
npx playwright test tests/pitch-templates.spec.ts --headed

Write-Host ""
Write-Host "🏗️  Building the app to check for errors..." -ForegroundColor Cyan
npm run build

Write-Host ""
Write-Host "✨ All tests complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To view the tools locally:" -ForegroundColor Cyan
Write-Host "  1. npm run dev" -ForegroundColor White
Write-Host "  2. Open http://localhost:3000/free" -ForegroundColor White
Write-Host ""
Write-Host "Available pages:" -ForegroundColor Cyan
Write-Host "  - /free                    (landing page)" -ForegroundColor White
Write-Host "  - /free/rate-calculator    (UGC rate calculator)" -ForegroundColor White
Write-Host "  - /free/pitch-templates    (email/DM templates)" -ForegroundColor White

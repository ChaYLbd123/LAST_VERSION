# Test avec capture des logs Django - PowerShell
# Usage: .\test_with_logs.ps1
# IMPORTANT: Lancer ce script dans un terminal séparé pendant que Django tourne

Write-Host "=== Test avec capture des logs Django ===" -ForegroundColor Green
Write-Host "IMPORTANT: Ce script doit être lancé dans un terminal séparé" -ForegroundColor Yellow
Write-Host "Pendant que Django tourne dans un autre terminal" -ForegroundColor Yellow
Write-Host "`nAppuyez sur une touche pour continuer..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# 1. Test de login
Write-Host "`n1. Test de login..." -ForegroundColor Yellow
try {
    $loginBody = @{
        id_utilisateur = "admin002"
        mot_de_passe = "admin"
    } | ConvertTo-Json

    $resp = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/users/login/" `
        -ContentType 'application/json' `
        -Body $loginBody

    $token = $resp.token
    Write-Host "✅ Login réussi" -ForegroundColor Green
    Write-Host "Token reçu: $($token.Substring(0, 50))..." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur de login: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 2. Test de l'endpoint des occupations actives
Write-Host "`n2. Test de l'endpoint des occupations actives..." -ForegroundColor Yellow
Write-Host "Regardez la console Django pour les logs d'erreur!" -ForegroundColor Red
Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

try {
    $occupationsResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Endpoint occupations accessible" -ForegroundColor Green
    Write-Host "Réponse reçue: $($occupationsResp.Count) éléments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur endpoint occupations: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "`nRegardez la console Django pour les détails de l'erreur 500!" -ForegroundColor Red
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi tu as une erreur 500, regarde la console Django pour:" -ForegroundColor Yellow
Write-Host "- Les logs d'erreur détaillés" -ForegroundColor Yellow
Write-Host "- La stack trace complète" -ForegroundColor Yellow
Write-Host "- Les variables request.user et request.auth" -ForegroundColor Yellow

# Test complet du système JWT - PowerShell
# Usage: .\test_complete_system.ps1

Write-Host "=== Test complet du système JWT ===" -ForegroundColor Green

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

    $access = $resp.access
    $refresh = $resp.refresh
    
    Write-Host "✅ Login réussi" -ForegroundColor Green
    Write-Host "Access token: $($access.Substring(0, 50))..." -ForegroundColor Cyan
    Write-Host "Refresh token: $($refresh.Substring(0, 50))..." -ForegroundColor Cyan
    Write-Host "User ID: $($resp.user.id)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur de login: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 2. Test de l'endpoint des occupations actives avec Bearer
Write-Host "`n2. Test occupations actives avec Bearer..." -ForegroundColor Yellow
try {
    $occupationsResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
        -Headers @{ Authorization = "Bearer $access" }

    Write-Host "✅ Endpoint occupations accessible avec Bearer" -ForegroundColor Green
    Write-Host "Réponse reçue: $($occupationsResp.Count) éléments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur endpoint occupations: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Test de l'endpoint des postes de capacité avec Bearer
Write-Host "`n3. Test postes de capacité avec Bearer..." -ForegroundColor Yellow
try {
    $postesResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/postes-capacite/" `
        -Headers @{ Authorization = "Bearer $access" }

    Write-Host "✅ Endpoint postes accessible avec Bearer" -ForegroundColor Green
    Write-Host "Réponse reçue: $($postesResp.Count) éléments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur endpoint postes: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Test de l'endpoint de refresh
Write-Host "`n4. Test de l'endpoint de refresh..." -ForegroundColor Yellow
try {
    $refreshBody = @{
        refresh = $refresh
    } | ConvertTo-Json

    $refreshResp = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/users/jwt/token/refresh/" `
        -ContentType 'application/json' `
        -Body $refreshBody

    $newAccess = $refreshResp.access
    Write-Host "✅ Refresh réussi" -ForegroundColor Green
    Write-Host "Nouveau access token: $($newAccess.Substring(0, 50))..." -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur refresh: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. Test avec le nouveau token
Write-Host "`n5. Test avec le nouveau token..." -ForegroundColor Yellow
try {
    $occupationsResp2 = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
        -Headers @{ Authorization = "Bearer $newAccess" }

    Write-Host "✅ Endpoint accessible avec le nouveau token" -ForegroundColor Green
    Write-Host "Réponse reçue: $($occupationsResp2.Count) éléments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur avec le nouveau token: $($_.Exception.Message)" -ForegroundColor Red
}

# 6. Test sans authentification (doit échouer)
Write-Host "`n6. Test sans authentification (doit échouer)..." -ForegroundColor Yellow
try {
    $noAuthResp = Invoke-WebRequest -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/"
    Write-Host "❌ Endpoint accessible sans auth (problème de sécurité!)" -ForegroundColor Red
    Write-Host "Status: $($noAuthResp.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "✅ Endpoint correctement protégé (401/403)" -ForegroundColor Green
    Write-Host "Erreur attendue: $($_.Exception.Message)" -ForegroundColor Cyan
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi tous les tests passent → Le système JWT fonctionne parfaitement!" -ForegroundColor Green
Write-Host "Le frontend peut maintenant utiliser le header Authorization" -ForegroundColor Green

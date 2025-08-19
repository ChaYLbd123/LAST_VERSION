# Test simple de l'endpoint whoami - PowerShell
# Usage: .\test_simple_endpoint.ps1

Write-Host "=== Test simple de l'endpoint whoami ===" -ForegroundColor Green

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

# 2. Test whoami (endpoint simple)
Write-Host "`n2. Test whoami..." -ForegroundColor Yellow
try {
    $whoamiResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/users/whoami/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Whoami réussi" -ForegroundColor Green
    Write-Host "Utilisateur: $($whoamiResp.user.id)" -ForegroundColor Cyan
    Write-Host "Authentifié: $($whoamiResp.is_authenticated)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur whoami: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 3. Test d'un endpoint protégé simple
Write-Host "`n3. Test d'un endpoint protégé simple..." -ForegroundColor Yellow
try {
    # Test avec l'endpoint de test d'authentification
    $testAuthResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/test-auth/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Endpoint test-auth accessible" -ForegroundColor Green
    Write-Host "Réponse: $($testAuthResp | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur test-auth: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi whoami fonctionne mais pas les autres → Problème dans les vues spécifiques" -ForegroundColor Yellow
Write-Host "Si tout échoue → Problème d'authentification général" -ForegroundColor Yellow

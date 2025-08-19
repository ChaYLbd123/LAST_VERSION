# Test de l'endpoint des occupations actives - PowerShell
# Usage: .\test_occupations_endpoint.ps1

Write-Host "=== Test de l'endpoint des occupations actives ===" -ForegroundColor Green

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

# 2. Test de l'endpoint des occupations actives avec Bearer
Write-Host "`n2. Test occupations actives avec Bearer..." -ForegroundColor Yellow
try {
    $occupationsResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Endpoint occupations accessible avec Bearer" -ForegroundColor Green
    Write-Host "Réponse reçue: $($occupationsResp.Count) éléments" -ForegroundColor Cyan
    if ($occupationsResp.Count -gt 0) {
        Write-Host "Premier élément: $($occupationsResp[0] | ConvertTo-Json -Depth 1)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Erreur endpoint occupations avec Bearer: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Test de l'endpoint des postes de capacité avec Bearer
Write-Host "`n3. Test postes de capacité avec Bearer..." -ForegroundColor Yellow
try {
    $postesResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/postes-capacite/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Endpoint postes accessible avec Bearer" -ForegroundColor Green
    Write-Host "Réponse reçue: $($postesResp.Count) éléments" -ForegroundColor Cyan
    if ($postesResp.Count -gt 0) {
        Write-Host "Premier poste: $($postesResp[0] | ConvertTo-Json -Depth 1)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Erreur endpoint postes avec Bearer: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Test avec cookie au lieu du header
Write-Host "`n4. Test avec cookie au lieu du header..." -ForegroundColor Yellow
try {
    # Créer une session avec cookie
    $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    
    # Faire le login pour obtenir le cookie
    $loginWithCookie = Invoke-WebRequest -Method Post -Uri "http://127.0.0.1:8000/api/users/login/" `
        -ContentType 'application/json' `
        -Body $loginBody `
        -WebSession $session

    # Tester l'endpoint des occupations avec le cookie
    $occupationsWithCookie = Invoke-WebRequest -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
        -WebSession $session

    Write-Host "✅ Endpoint occupations accessible avec cookie" -ForegroundColor Green
    Write-Host "Status: $($occupationsWithCookie.StatusCode)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur avec cookie: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. Test sans authentification (doit échouer)
Write-Host "`n5. Test sans authentification (doit échouer)..." -ForegroundColor Yellow
try {
    $noAuthResp = Invoke-WebRequest -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/"
    Write-Host "❌ Endpoint accessible sans auth (problème de sécurité!)" -ForegroundColor Red
    Write-Host "Status: $($noAuthResp.StatusCode)" -ForegroundColor Red
} catch {
    Write-Host "✅ Endpoint correctement protégé (401/403)" -ForegroundColor Green
    Write-Host "Erreur attendue: $($_.Exception.Message)" -ForegroundColor Cyan
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi tu as des erreurs 401 → Problème d'authentification (token non envoyé)" -ForegroundColor Yellow
Write-Host "Si tu as des erreurs 500 → Regarder la console Django pour les détails" -ForegroundColor Yellow
Write-Host "Si tu as des erreurs 404 → Endpoint n'existe pas dans les URLs" -ForegroundColor Yellow

# Test de l'endpoint des navires - PowerShell
# Usage: .\test_navires_endpoint.ps1

Write-Host "=== Test de l'endpoint des navires ===" -ForegroundColor Green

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

# 2. Test whoami pour vérifier l'authentification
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

# 3. Test de l'endpoint des navires (endpoint critique)
Write-Host "`n3. Test de l'endpoint des navires..." -ForegroundColor Yellow
try {
    $naviresResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/navires/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Endpoint navires accessible" -ForegroundColor Green
    Write-Host "Réponse reçue: $($naviresResp.Count) éléments" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur endpoint navires: $($_.Exception.Message)" -ForegroundColor Red
    
    # Test avec l'endpoint des occupations actives
    Write-Host "`n4. Test de l'endpoint des occupations actives..." -ForegroundColor Yellow
    try {
        $occupationsResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/occupations/actives/" `
            -Headers @{ Authorization = "Bearer $token" }

        Write-Host "✅ Endpoint occupations accessible" -ForegroundColor Green
        Write-Host "Réponse reçue: $($occupationsResp.Count) éléments" -ForegroundColor Cyan
    } catch {
        Write-Host "❌ Erreur endpoint occupations: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# 4. Test avec cookie au lieu du header
Write-Host "`n5. Test avec cookie au lieu du header..." -ForegroundColor Yellow
try {
    # Créer une session avec cookie
    $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    
    # Faire le login pour obtenir le cookie
    $loginWithCookie = Invoke-WebRequest -Method Post -Uri "http://127.0.0.1:8000/api/users/login/" `
        -ContentType 'application/json' `
        -Body $loginBody `
        -WebSession $session

    # Tester l'endpoint avec le cookie
    $naviresWithCookie = Invoke-WebRequest -Method Get -Uri "http://127.0.0.1:8000/api/chef-escale/navires/" `
        -WebSession $session

    Write-Host "✅ Endpoint navires accessible avec cookie" -ForegroundColor Green
    Write-Host "Status: $($naviresWithCookie.StatusCode)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur avec cookie: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi tu as des erreurs 401 → Problème d'authentification (token non envoyé)" -ForegroundColor Yellow
Write-Host "Si tu as des erreurs 500 → Regarder la console Django pour les détails" -ForegroundColor Yellow

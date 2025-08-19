# Test d'authentification JWT - PowerShell
# Exécuter après avoir redémarré le backend

Write-Host "=== Test d'authentification JWT ===" -ForegroundColor Green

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

# 2. Test whoami avec Bearer
Write-Host "`n2. Test whoami avec Bearer..." -ForegroundColor Yellow
try {
    $whoamiResp = Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8000/api/users/whoami/" `
        -Headers @{ Authorization = "Bearer $token" }

    Write-Host "✅ Whoami réussi" -ForegroundColor Green
    Write-Host "Utilisateur: $($whoamiResp.user.id)" -ForegroundColor Cyan
    Write-Host "Authentifié: $($whoamiResp.is_authenticated)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Erreur whoami: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Décodage du token pour vérifier le contenu
Write-Host "`n3. Décodage du token..." -ForegroundColor Yellow
try {
    $parts = $token.Split('.')
    if ($parts.Length -eq 3) {
        $payloadPart = $parts[1]
        $pad = $payloadPart + '=' * ((4 - $payloadPart.Length % 4) % 4)
        $decodedPayload = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($pad))
        
        Write-Host "✅ Token décodé" -ForegroundColor Green
        Write-Host "Payload: $decodedPayload" -ForegroundColor Cyan
        
        # Vérifier le user_id
        if ($decodedPayload -match '"user_id":"([^"]+)"') {
            $userId = $matches[1]
            Write-Host "User ID dans le token: $userId" -ForegroundColor Cyan
        }
    } else {
        Write-Host "❌ Format de token invalide" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Erreur de décodage: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green

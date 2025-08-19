# Test de redirection après login - PowerShell
# Usage: .\test_redirection.ps1

Write-Host "=== Test de redirection après login ===" -ForegroundColor Green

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
    Write-Host "User ID: $($resp.user.id)" -ForegroundColor Cyan
    Write-Host "User Role: $($resp.user.role)" -ForegroundColor Cyan
    
    # 2. Test de décodage du token
    Write-Host "`n2. Test de décodage du token..." -ForegroundColor Yellow
    
    # Décoder le payload JWT (partie du milieu)
    $tokenParts = $access.Split('.')
    if ($tokenParts.Length -eq 3) {
        $payload = $tokenParts[1]
        # Ajouter le padding nécessaire pour base64
        $paddedPayload = $payload + ("=" * (4 - ($payload.Length % 4)))
        try {
            $decodedBytes = [System.Convert]::FromBase64String($paddedPayload)
            $decodedJson = [System.Text.Encoding]::UTF8.GetString($decodedBytes)
            $decodedData = $decodedJson | ConvertFrom-Json
            
            Write-Host "✅ Token décodé avec succès" -ForegroundColor Green
            Write-Host "User ID dans le token: $($decodedData.user_id)" -ForegroundColor Cyan
            Write-Host "Role dans le token: $($decodedData.role)" -ForegroundColor Cyan
            Write-Host "Expiration: $($decodedData.exp)" -ForegroundColor Cyan
            
            # Vérifier la cohérence
            if ($decodedData.user_id -eq $resp.user.id) {
                Write-Host "✅ User ID cohérent entre réponse et token" -ForegroundColor Green
            } else {
                Write-Host "❌ User ID incohérent!" -ForegroundColor Red
            }
            
        } catch {
            Write-Host "❌ Erreur lors du décodage: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ Format de token invalide" -ForegroundColor Red
    }
    
} catch {
    Write-Host "❌ Erreur de login: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "`nSi le token est bien décodé avec user_id et role → La redirection devrait fonctionner" -ForegroundColor Green
Write-Host "Vérifiez dans le navigateur que:" -ForegroundColor Yellow
Write-Host "1. Les tokens sont dans localStorage" -ForegroundColor Yellow
Write-Host "2. AuthService.getUserRole() retourne le bon rôle" -ForegroundColor Yellow
Write-Host "3. La redirection se fait vers la bonne page" -ForegroundColor Yellow

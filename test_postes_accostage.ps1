# Script de test PowerShell pour l'API des postes d'accostage
# Utilisez ce script pour tester l'endpoint POST /api/chef-escale/postes-accostage/

# Configuration
$API_BASE = "http://127.0.0.1:8000"
$ENDPOINT = "/api/chef-escale/postes-accostage/"
$TOKEN = "VOTRE_TOKEN_ICI"  # Remplacez par votre vrai token JWT

Write-Host "🧪 Test de l'API des postes d'accostage" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Test 1: Création d'un poste valide
Write-Host "`n1️⃣ Test de création d'un poste valide..." -ForegroundColor Green

$body1 = @{
    id_poste = "TEST01"
    longueur_poste_en_m = 200
    largeur_poste_en_m = 30
    profondeur_poste_en_m = 10
} | ConvertTo-Json

try {
    $response1 = Invoke-WebRequest -Uri "$API_BASE$ENDPOINT" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $body1

    Write-Host "✅ Succès! Status: $($response1.StatusCode)" -ForegroundColor Green
    Write-Host "Réponse: $($response1.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Détails de l'erreur: $errorBody" -ForegroundColor Red
    }
}

# Test 2: Test avec des données invalides (longueur négative)
Write-Host "`n2️⃣ Test avec des données invalides (longueur négative)..." -ForegroundColor Yellow

$body2 = @{
    id_poste = "TEST02"
    longueur_poste_en_m = -100  # Valeur négative invalide
    largeur_poste_en_m = 30
    profondeur_poste_en_m = 10
} | ConvertTo-Json

try {
    $response2 = Invoke-WebRequest -Uri "$API_BASE$ENDPOINT" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $TOKEN"
            "Content-Type" = "application/json"
        } `
        -Body $body2

    Write-Host "⚠️ Réponse inattendue: $($response2.StatusCode)" -ForegroundColor Yellow
} catch {
    Write-Host "✅ Erreur attendue: $($_.Exception.Message)" -ForegroundColor Green
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Détails de l'erreur: $errorBody" -ForegroundColor Gray
    }
}

# Test 3: Test sans token d'authentification
Write-Host "`n3️⃣ Test sans token d'authentification..." -ForegroundColor Yellow

$body3 = @{
    id_poste = "TEST03"
    longueur_poste_en_m = 150
    largeur_poste_en_m = 25
    profondeur_poste_en_m = 8
} | ConvertTo-Json

try {
    $response3 = Invoke-WebRequest -Uri "$API_BASE$ENDPOINT" `
        -Method POST `
        -Headers @{
            "Content-Type" = "application/json"
        } `
        -Body $body3

    Write-Host "⚠️ Réponse inattendue: $($response3.StatusCode)" -ForegroundColor Yellow
} catch {
    Write-Host "✅ Erreur d'authentification attendue: $($_.Exception.Message)" -ForegroundColor Green
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Détails de l'erreur: $errorBody" -ForegroundColor Gray
    }
}

# Test 4: Test de récupération des postes (GET)
Write-Host "`n4️⃣ Test de récupération des postes (GET)..." -ForegroundColor Green

try {
    $response4 = Invoke-WebRequest -Uri "$API_BASE$ENDPOINT" `
        -Method GET `
        -Headers @{
            "Authorization" = "Bearer $TOKEN"
        }

    Write-Host "✅ Succès! Status: $($response4.StatusCode)" -ForegroundColor Green
    Write-Host "Réponse: $($response4.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Détails de l'erreur: $errorBody" -ForegroundColor Red
    }
}

Write-Host "`n🎯 Tests terminés!" -ForegroundColor Cyan
Write-Host "Vérifiez les résultats ci-dessus pour identifier les problèmes potentiels." -ForegroundColor Yellow

# Script de test PowerShell pour l'API de création de navire arrivee
$API_BASE = "http://127.0.0.1:8000"
$ENDPOINT = "/api/chef-escale/navires/arrivee/"
$TOKEN = "VOTRE_TOKEN_ICI"

Write-Host "🧪 Test de l'API de création de navire arrivee" -ForegroundColor Cyan

# Test 1: Création d'un navire amarré maintenant
$body1 = @{
    num_escale = "ESC010"
    nom_navire = "TEST NAVIRE"
    id_poste = "12"
    etat_navire = "A QUAI"
    date_arrivee_reelle = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss")
    date_debut_occupation = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss")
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
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎯 Test terminé!" -ForegroundColor Cyan

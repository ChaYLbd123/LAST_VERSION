# Script PowerShell pour tester l'endpoint d'arrivée de navire (modèles corrigés)
# Usage: .\test_arrivee_corrige.ps1

Write-Host "=== Test de l'endpoint d'arrivée de navire (modèles corrigés) ===" -ForegroundColor Green

# 1. Login pour obtenir un token
Write-Host "`n1. Login pour obtenir un token..." -ForegroundColor Yellow
$loginBody = @{
    id_utilisateur = "admin002"
    mot_de_passe = "admin"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/users/login/" -ContentType "application/json" -Body $loginBody
    $accessToken = $loginResponse.access
    Write-Host "✅ Login réussi, token obtenu" -ForegroundColor Green
    Write-Host "   Token: $($accessToken.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur lors du login: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 2. Test avec poste_id (recommandé)
Write-Host "`n2. Test avec poste_id..." -ForegroundColor Yellow
$testDataPosteId = @{
    num_escale = "ESC999"
    nom_navire = "TEST_NAVIRE_POSTE_ID"
    longueur_navire_en_m = 200
    largeur_navire_en_m = 10
    profondeur_navire_en_m = 9
    provenance = "CAS"
    destination = "KAK"
    etat_navire = "A QUAI"
    poste_id = "12"
} | ConvertTo-Json

try {
    $responsePosteId = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/chef-escale/navires/arrivee/" -Headers @{ Authorization = "Bearer $accessToken" } -ContentType "application/json" -Body $testDataPosteId
    Write-Host "✅ Test avec poste_id réussi!" -ForegroundColor Green
    Write-Host "   Navire créé: $($responsePosteId.navire.num_escale)" -ForegroundColor Gray
    Write-Host "   Occupation créée: $($responsePosteId.occupation.id_occupation)" -ForegroundColor Gray
    Write-Host "   Poste assigné: $($responsePosteId.occupation.poste.id_poste)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur avec poste_id: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Détails: $errorBody" -ForegroundColor Red
    }
}

# 3. Test avec id_poste (compatibilité)
Write-Host "`n3. Test avec id_poste (compatibilité)..." -ForegroundColor Yellow
$testDataIdPoste = @{
    num_escale = "ESC998"
    nom_navire = "TEST_NAVIRE_ID_POSTE"
    longueur_navire_en_m = 150
    largeur_navire_en_m = 8
    profondeur_navire_en_m = 7
    provenance = "TNG"
    destination = "AGD"
    etat_navire = "A QUAI"
    id_poste = "13"
} | ConvertTo-Json

try {
    $responseIdPoste = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/chef-escale/navires/arrivee/" -Headers @{ Authorization = "Bearer $accessToken" } -ContentType "application/json" -Body $testDataIdPoste
    Write-Host "✅ Test avec id_poste réussi!" -ForegroundColor Green
    Write-Host "   Navire créé: $($responseIdPoste.navire.num_escale)" -ForegroundColor Gray
    Write-Host "   Occupation créée: $($responseIdPoste.occupation.id_occupation)" -ForegroundColor Gray
    Write-Host "   Poste assigné: $($responseIdPoste.occupation.poste.id_poste)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur avec id_poste: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorContent = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorContent)
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Détails: $errorBody" -ForegroundColor Red
    }
}

# 4. Test sans token (doit échouer)
Write-Host "`n4. Test sans token (doit échouer)..." -ForegroundColor Yellow
try {
    $responseNoAuth = Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/chef-escale/navires/arrivee/" -ContentType "application/json" -Body $testDataPosteId
    Write-Host "❌ Erreur: L'endpoint devrait être protégé!" -ForegroundColor Red
} catch {
    Write-Host "✅ Test sans token échoue correctement (401)" -ForegroundColor Green
}

Write-Host "`n=== Test terminé ===" -ForegroundColor Green
Write-Host "Si les tests 2 et 3 passent, l'erreur 'id_poste' est corrigée!" -ForegroundColor Cyan
Write-Host "Les modèles utilisent maintenant les VRAIES colonnes de la base de données." -ForegroundColor Cyan

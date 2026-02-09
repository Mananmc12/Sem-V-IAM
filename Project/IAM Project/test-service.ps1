# Test Provisioning Service
Write-Host "Testing Provisioning Service..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:4000/health" -Method Get
    Write-Host "Health Status: $($health.status)" -ForegroundColor Green
    Write-Host "Keycloak: $($health.keycloak)" -ForegroundColor Green
    Write-Host "Message: $($health.message)" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}
Write-Host ""

# Test 2: Create User
Write-Host "2. Testing Create User..." -ForegroundColor Yellow
$userData = @{
    username = "testuser"
    email = "test@example.com"
    password = "Password@123"
    role = "student"
} | ConvertTo-Json

try {
    $result = Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Post -Body $userData -ContentType "application/json"
    Write-Host "User created successfully!" -ForegroundColor Green
    Write-Host "User ID: $($result.id)" -ForegroundColor Green
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
}
Write-Host ""

# Test 3: List Users
Write-Host "3. Testing List Users..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "http://localhost:4000/users" -Method Get
    Write-Host "Found $($users.Count) users" -ForegroundColor Green
    $users | ForEach-Object {
        Write-Host "  - $($_.username) ($($_.email)) - $($_.enabled)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}
Write-Host ""
Write-Host "Test completed!" -ForegroundColor Green


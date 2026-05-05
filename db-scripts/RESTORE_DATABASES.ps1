#!/usr/bin/env pwsh
# ============================================================================
# ADS LAB - Restore All Databases from SQL Scripts
# ============================================================================
# Purpose: Recreate all assignment databases via psql script execution
# Usage: ./RESTORE_DATABASES.ps1
# ============================================================================

param(
    [string]$PostgresUser = "postgres",
    [string]$PostgresHost = "localhost",
    [string]$PostgresPort = "5432",
    [string]$ProgressFile = ".\RESTORE_PROGRESS.log"
)

# Color output helpers
function Write-Status {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "[OK] $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

Write-Status "=== ADS LAB Database Restoration ===" 
Write-Status "PostgreSQL Host: $PostgresHost"
Write-Status "PostgreSQL User: $PostgresUser"
Write-Status "PostgreSQL Port: $PostgresPort"
Write-Status ""

# Check if psql is available
$psqlFound = $false
try {
    $psqlVersion = psql --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        $psqlFound = $true
        Write-Success "PostgreSQL client found: $psqlVersion"
    }
} catch {
    Write-Error-Custom "PostgreSQL client (psql) not found. Ensure it's installed and in PATH."
    exit 1
}

# Get the directory of this script
$scriptDir = Split-Path -Path $MyInvocation.MyCommand.Definition -Parent
$restoreScript = Join-Path -Path $scriptDir -ChildPath "RESTORE_ALL_DATABASES.sql"

if (-not (Test-Path $restoreScript)) {
    Write-Error-Custom "Script not found: $restoreScript"
    exit 1
}

Write-Status "Found restoration script: $restoreScript"
Write-Status ""

# Prompt for password
Write-Status "A password prompt will appear. Enter PostgreSQL password for user '$PostgresUser'"
Write-Status ""

Try {
    # Execute the master SQL script
    $env:PGPASSWORD = Read-Host "PostgreSQL Password" -AsSecureString | ConvertFrom-SecureString -AsPlainText
    Write-Status "Connecting to PostgreSQL and executing restoration script..."
    
    psql -h $PostgresHost -U $PostgresUser -p $PostgresPort -f $restoreScript 2>&1 | Tee-Object -FilePath $ProgressFile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success ""
        Write-Success "========================================"
        Write-Success "ALL DATABASES RESTORED SUCCESSFULLY!"
        Write-Success "========================================"
        Write-Success ""
        Write-Success "Created Databases:"
        Write-Success "  - db23510007 (Assignment01 & A2)"
        Write-Success "  - assignment3_db (Assignment03)"
        Write-Success "  - assignment4_db (Assignment04)"
        Write-Success "  - assignment6_db (Assignment06)"
        Write-Success "  - assignment7_db (Assignment07)"
        Write-Success "  - assignment8_db (Assignment08)"
        Write-Success ""
        Write-Status "Log saved to: $ProgressFile"
    } else {
        Write-Error-Custom "Restoration failed with exit code: $LASTEXITCODE"
        Write-Status "Check log for details: $ProgressFile"
        exit 1
    }
} catch {
    Write-Error-Custom "An error occurred: $_"
    exit 1
} finally {
    # Clear password from environment
    if ($env:PGPASSWORD) {
        Remove-Item env:PGPASSWORD -ErrorAction SilentlyContinue
    }
}

Write-Status ""
Write-Status "Next Steps:"
Write-Status "1. Update app config files (db.js, .env, etc.) to use correct database names"
Write-Status "2. Restart application backends"
Write-Status "3. Verify connections and seed data"
Write-Status ""

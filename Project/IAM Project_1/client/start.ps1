# PowerShell script to start React with workaround for exclamation mark in path
$env:WEBPACK_CACHE_DIR = "$env:TEMP\access-governance-cache"
$env:SKIP_PREFLIGHT_CHECK = "true"
npm start


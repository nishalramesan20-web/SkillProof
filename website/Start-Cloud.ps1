$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$secret = $null
$pointer = [IntPtr]::Zero
try {
    if (-not $env:OPENAI_API_KEY) {
        Write-Host 'Online AI requires an OpenAI API key and internet access.'
        Write-Host 'Enter your key below. It is hidden while typing and is not saved by this launcher.'
        Write-Host 'Press Enter without a key to use the non-AI features.'
        $secret = Read-Host 'OpenAI API key' -AsSecureString
        if ($secret.Length -gt 0) {
            $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
            $env:OPENAI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
        }
    }
    $env:SKILLPROOF_OPEN = '1'
    & node (Join-Path $PSScriptRoot 'launch.mjs')
    if ($LASTEXITCODE -ne 0) { Write-Host "SkillProof exited with code $LASTEXITCODE." }
} finally {
    if ($pointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
        Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue
    }
    if ($null -ne $secret) { $secret.Dispose() }
}

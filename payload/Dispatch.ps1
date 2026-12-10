param([ValidateSet('launch','enable','disable','restore')][string]$Action='launch')
if($PSVersionTable.PSVersion.Major -gt 5){& "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath -Action $Action;exit $LASTEXITCODE}
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'Portable.Common.ps1')
$taskRoot=$PSScriptRoot
try {
    $null=Get-PortraitInstall $taskRoot
    if($Action -eq 'restore'){& (Join-Path $taskRoot 'Uninstall.ps1');return}
    $taskState=Join-Path $taskRoot 'state'
    if($Action -eq 'disable'){[IO.File]::WriteAllText((Join-Path $taskState 'stop.request'),'disable')}
    $taskHasher=[Security.Cryptography.SHA256]::Create()
    try{$taskKey=([BitConverter]::ToString($taskHasher.ComputeHash([Text.Encoding]::UTF8.GetBytes($taskRoot.ToLowerInvariant())))).Replace('-','').Substring(0,20)}finally{$taskHasher.Dispose()}
    $taskMutex=New-Object Threading.Mutex($false,('Local\CodexPortraitLauncher-'+$taskKey))
    $taskHeld=$false
    try {
        $taskWait=if($Action -eq 'launch'){0}else{30000}
        try{$taskHeld=$taskMutex.WaitOne($taskWait)}catch [Threading.AbandonedMutexException]{$taskHeld=$true}
        if(!$taskHeld){if($Action -eq 'launch'){return};throw 'Another portrait launcher action is still running.'}
        $taskPreference=Join-Path $taskState 'preferences.json'
        $taskAutomatic=[bool](Read-PortraitJson $taskPreference).automatic
        if($Action -eq 'enable'){$taskAutomatic=$true}
        if($Action -eq 'disable'){$taskAutomatic=$false}
        if($Action -ne 'launch'){Write-PortraitJson $taskPreference @{automatic=$taskAutomatic;updatedUtc=[DateTime]::UtcNow.ToString('o')}}
        if($Action -eq 'disable'){Stop-PortraitHelper $taskRoot;Write-Output 'Portraits disabled and previous native pet preference restored.';return}
        $taskConnection=Read-PortraitJson (Join-Path $taskRoot 'connection.json')
        $env:CODEX_HOME=$taskConnection.codexHome
        $taskApp=Get-PortraitApp
        $taskConnection.installedExe=$taskApp.installedExe;$taskConnection.appAlias=$taskApp.appAlias
        Write-PortraitJson (Join-Path $taskRoot 'connection.json') $taskConnection
        if($taskAutomatic){& (Join-Path $taskRoot 'Enable-Normal.ps1')}
        else{Start-Process -FilePath $taskConnection.appAlias -ArgumentList ('"--user-data-dir='+$taskConnection.profile+'"') -WindowStyle Normal}
    } finally {if($taskHeld){$taskMutex.ReleaseMutex()};$taskMutex.Dispose()}
} catch {
    if(Test-Path -LiteralPath (Join-Path $taskRoot 'state')){($_|Out-String)|Add-Content -LiteralPath (Join-Path $taskRoot 'state\errors.log')}
    Add-Type -AssemblyName System.Windows.Forms
    [Windows.Forms.MessageBox]::Show($_.Exception.Message,'Codex Portraits')|Out-Null
    exit 1
}

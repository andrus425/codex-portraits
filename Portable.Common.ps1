Set-StrictMode -Version 2
function Read-PortraitJson([string]$Path) {
    [IO.File]::ReadAllText($Path,[Text.Encoding]::UTF8) | ConvertFrom-Json
}
function Write-PortraitJson([string]$Path,$Value) {
    [IO.File]::WriteAllText($Path,($Value|ConvertTo-Json -Depth 20),[Text.UTF8Encoding]::new($false))
}
function Get-PortraitChildPath([string]$Root,[string]$Relative) {
    $base=[IO.Path]::GetFullPath($Root).TrimEnd('\')+'\'
    if([string]::IsNullOrWhiteSpace($Relative) -or [IO.Path]::IsPathRooted($Relative) -or $Relative.Contains(':')){throw 'Expected a relative package path.'}
    $result=[IO.Path]::GetFullPath((Join-Path $base $Relative))
    if(!$result.StartsWith($base,[StringComparison]::OrdinalIgnoreCase)){throw 'Package path escapes its folder.'}
    # A syntactically contained path can still leave the tree through a junction.
    $ancestor=$result
    while($ancestor.Length -ge $base.TrimEnd('\').Length){
        if(Test-Path -LiteralPath $ancestor){
            if((Get-Item -LiteralPath $ancestor -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Package paths cannot pass through a symbolic link or junction.'}
        }
        $next=Split-Path $ancestor
        if($next -eq $ancestor -or [string]::IsNullOrEmpty($next)){break}
        $ancestor=$next
    }
    return $result
}
function Get-PortraitApp {
    $packages=@(Get-AppxPackage -Name OpenAI.Codex -ErrorAction Stop | Where-Object {$_.InstallLocation})
    if($packages.Count -ne 1){throw 'Install and open the Windows Codex desktop app for this Windows account first. Exactly one OpenAI.Codex package is required.'}
    $package=$packages[0]
    $exe=Join-Path $package.InstallLocation 'app\ChatGPT.exe'
    if(!(Test-Path -LiteralPath $exe -PathType Leaf)){throw 'This Codex package has a different layout. Setup has not changed the app.'}
    $alias=Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps\chatgpt-desktop.exe'
    if(!(Test-Path -LiteralPath $alias -PathType Leaf)){$alias=$exe}
    return [pscustomobject]@{installedExe=$exe;appAlias=$alias;version=[string]$package.Version;family=[string]$package.PackageFamilyName}
}
function Get-PortraitAppProcesses([string]$Exe,[string]$Profile) {
    @(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" -ErrorAction Stop | Where-Object {
        [string]::Equals([string]$_.ExecutablePath,$Exe,[StringComparison]::OrdinalIgnoreCase) -and
        ([string]$_.CommandLine -notmatch '--type=') -and
        (([string]$_.CommandLine -notmatch '--user-data-dir') -or ([string]$_.CommandLine).IndexOf($Profile,[StringComparison]::OrdinalIgnoreCase) -ge 0)
    })
}
function New-PortraitShortcut([string]$Path,[string]$Target,[string]$Arguments,[string]$WorkingDirectory,[string]$Icon) {
    if(Test-Path -LiteralPath $Path){throw ('Shortcut already exists; it was not overwritten: '+$Path)}
    $shell=New-Object -ComObject WScript.Shell
    $shortcut=$shell.CreateShortcut($Path)
    $shortcut.TargetPath=$Target
    $shortcut.Arguments=$Arguments
    $shortcut.WorkingDirectory=$WorkingDirectory
    $shortcut.WindowStyle=7
    $shortcut.IconLocation=$Icon+',0'
    $shortcut.Save()
}
function Assert-PortraitNode([string]$Node) {
    if(!(Test-Path -LiteralPath $Node -PathType Leaf)){throw 'The bundled Node runtime is missing. Extract the entire ZIP again.'}
    $result=& $Node -e "const{DatabaseSync}=require('node:sqlite');const d=new DatabaseSync(':memory:');d.exec('SELECT 1');d.close();if(typeof WebSocket!=='function'||typeof fetch!=='function'||process.arch!=='x64')process.exit(2);console.log(process.version)" 2>$null
    if($LASTEXITCODE -ne 0){throw 'The bundled Windows x64 runtime could not start or is missing required APIs.'}
    return [string]($result | Select-Object -Last 1)
}
function Get-PortraitInstall([string]$Root) {
    $manifest=Read-PortraitJson (Join-Path $Root 'installation.json')
    if($manifest.product -ne 'CodexPortraitsPortable' -or $manifest.schema -ne 1 -or
       ![string]::Equals([IO.Path]::GetFullPath($manifest.installRoot),[IO.Path]::GetFullPath($Root),[StringComparison]::OrdinalIgnoreCase)) {throw 'The installation marker does not match this folder.'}
    return $manifest
}
function Remove-PortraitOwnedFile([string]$Path) {
    # Defender/indexing can hold an executable briefly after a helper exits.
    for($attempt=0;$attempt -lt 20;$attempt++){
        try{if(Test-Path -LiteralPath $Path -PathType Leaf){Remove-Item -LiteralPath $Path -ErrorAction Stop};return}
        catch [IO.IOException]{if($attempt -eq 19){throw};Start-Sleep -Milliseconds 250}
        catch [UnauthorizedAccessException]{if($attempt -eq 19){throw};Start-Sleep -Milliseconds 250}
    }
}
function Stop-PortraitHelper([string]$Root) {
    $config=Read-PortraitJson (Join-Path $Root 'connection.json')
    $state=Join-Path $Root 'state'
    [IO.File]::WriteAllText((Join-Path $state 'stop.request'),'disable')
    $script=Join-Path $Root 'normal-controller.cjs'
    $old=$null
    if(Test-Path -LiteralPath (Join-Path $state 'controller.json')){$old=Read-PortraitJson (Join-Path $state 'controller.json')}
    if($old -and $old.pid){
        for($attempt=0;$attempt -lt 60;$attempt++){
            $proc=Get-CimInstance Win32_Process -Filter ('ProcessId='+[int]$old.pid) -ErrorAction SilentlyContinue
            if(!$proc -or !([string]$proc.CommandLine).Contains($script)){break}
            Start-Sleep -Milliseconds 200
        }
    }
    & $config.node $script remove
    if($LASTEXITCODE -ne 0){throw 'Could not restore the appearance/native pet preference. Fully quit Codex and retry Disable or Uninstall.'}
    if(Test-Path -LiteralPath (Join-Path $state 'pet-session.json')){throw 'Native pet preference restoration is pending. Fully quit Codex and retry.'}
    # Never stop Codex. Only a stuck, path-verified copy of our own Node helper.
    if($old -and $old.pid){
        $proc=Get-CimInstance Win32_Process -Filter ('ProcessId='+[int]$old.pid) -ErrorAction SilentlyContinue
        if($proc -and [string]::Equals([string]$proc.ExecutablePath,$config.node,[StringComparison]::OrdinalIgnoreCase) -and ([string]$proc.CommandLine).Contains($script)){
            Stop-Process -Id ([int]$old.pid) -ErrorAction Stop
        }
    }
}

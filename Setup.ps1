[CmdletBinding()]
param(
    [string]$InstallDirectory=(Join-Path $env:LOCALAPPDATA 'CodexPortrait'),
    [string]$ProfilePath=(Join-Path $env:APPDATA 'Codex\web\Codex'),
    [string]$CodexHome=$(if($env:CODEX_HOME){$env:CODEX_HOME}else{Join-Path $env:USERPROFILE '.codex'}),
    [ValidateSet('kiisler','liang','helme','emil','varro','ligi')][string]$Person='kiisler',
    [switch]$StartWithWindows,[switch]$NoLaunch,[switch]$NoShortcuts,[switch]$CheckOnly
)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'Portable.Common.ps1')
$package=Read-PortraitJson (Join-Path $PSScriptRoot 'PACKAGE.json')
$files=Read-PortraitJson (Join-Path $PSScriptRoot 'PAYLOAD-MANIFEST.json')
foreach($entry in $files){
    $file=Get-PortraitChildPath (Join-Path $PSScriptRoot 'payload') $entry.file
    if(!(Test-Path -LiteralPath $file -PathType Leaf) -or (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $entry.sha256){throw ('Package integrity check failed: '+$entry.file+'. Extract the ZIP again.')}
}
$app=Get-PortraitApp
$nodeVersion=Assert-PortraitNode (Join-Path $PSScriptRoot 'payload\runtime\node.exe')
$destination=[IO.Path]::GetFullPath($InstallDirectory).TrimEnd('\')
$profile=[IO.Path]::GetFullPath($ProfilePath).TrimEnd('\')
$homePath=[IO.Path]::GetFullPath($CodexHome).TrimEnd('\')
if(!(Test-Path -LiteralPath $profile -PathType Container)){throw 'Codex has not created this profile. Open Codex and sign in normally once, then quit it and run Setup again. For a custom profile, pass -ProfilePath.'}
if(!(Test-Path -LiteralPath $homePath -PathType Container)){throw 'The Codex home folder is missing. Open Codex normally first, or pass -CodexHome for your custom location.'}
$running=@(Get-PortraitAppProcesses $app.installedExe $profile)
Write-Output ('Detected Codex '+$app.version+'; bundled Node '+$nodeVersion+'.')
if($CheckOnly){
    [pscustomobject]@{compatibleLayout=$true;testedCodexVersion=$package.testedCodexVersion;detectedCodexVersion=$app.version;nodeVersion=$nodeVersion;profileExists=$true;appRunning=($running.Count -gt 0);destinationExists=(Test-Path -LiteralPath $destination)}|Format-List
    Write-Output 'Read-only compatibility checks passed. Native UI compatibility still requires a launch test.'
    return
}
if(Test-Path -LiteralPath $destination){throw ('Setup will not overwrite an existing folder: '+$destination+'. Your current installation is unchanged. Choose another empty install path, or uninstall the old portable installation first.')}
if($running.Count -gt 0){throw 'Quit Codex completely using its Quit command, then run Setup again. No process was closed.'}
if($NoShortcuts -and $StartWithWindows){throw '-NoShortcuts cannot be combined with -StartWithWindows.'}
$desktop=[Environment]::GetFolderPath('Desktop')
$programs=[Environment]::GetFolderPath('Programs')
$startup=[Environment]::GetFolderPath('Startup')
$controlDirectory=Join-Path $desktop 'Codex Portrait Controls'
$menuDirectory=Join-Path $programs 'Codex Portraits'
$launcherShortcut=Join-Path $desktop 'Codex with Portraits.lnk'
$startupShortcut=Join-Path $startup 'Codex Portraits.lnk'
if(!$NoShortcuts){
    foreach($item in @($controlDirectory,$menuDirectory,$launcherShortcut)) {if(Test-Path -LiteralPath $item){throw ('Setup will not overwrite existing shortcuts: '+$item)}}
    if($StartWithWindows -and (Test-Path -LiteralPath $startupShortcut)){throw 'The Codex Portraits sign-in shortcut already exists and was not overwritten.'}
}
$createdShortcuts=New-Object Collections.Generic.List[string]
$createdDirectories=New-Object Collections.Generic.List[string]
$createdInstall=$false
try {
    New-Item -ItemType Directory -Path $destination -ErrorAction Stop|Out-Null
    $createdInstall=$true
    foreach($entry in $files){
        $from=Get-PortraitChildPath (Join-Path $PSScriptRoot 'payload') $entry.file
        $to=Get-PortraitChildPath $destination $entry.file
        New-Item -ItemType Directory -Path (Split-Path $to) -Force|Out-Null
        Copy-Item -LiteralPath $from -Destination $to
    }
    $state=Join-Path $destination 'state';New-Item -ItemType Directory -Path $state|Out-Null
    Write-PortraitJson (Join-Path $destination 'installation.json') @{schema=1;product='CodexPortraitsPortable';version=$package.version;installRoot=$destination;createdUtc=[DateTime]::UtcNow.ToString('o');files=@($files.file);shortcuts=@();shortcutDirectories=@();status='installing'}
    Write-PortraitJson (Join-Path $destination 'connection.json') @{profile=$profile;codexHome=$homePath;appAlias=$app.appAlias;installedExe=$app.installedExe;node=(Join-Path $destination 'runtime\node.exe');stateDirectory=$state;testedPackageVersion=$package.testedCodexVersion}
    $defaults=Read-PortraitJson (Join-Path $PSScriptRoot 'DEFAULTS.json')
    Write-PortraitJson (Join-Path $state 'effects.json') $defaults.effects
    Write-PortraitJson (Join-Path $state 'appearance.json') @{version=1;person=$Person;updatedUtc=[DateTime]::UtcNow.ToString('o')}
    Write-PortraitJson (Join-Path $state 'preferences.json') @{automatic=$true;updatedUtc=[DateTime]::UtcNow.ToString('o')}
    $icon=Join-Path $destination 'Codex.ico';$launcher=Join-Path $destination 'Codex Portrait.exe'
    if(!$NoShortcuts){
        foreach($directory in @($controlDirectory,$menuDirectory)){New-Item -ItemType Directory -Path $directory|Out-Null;$createdDirectories.Add($directory)}
        foreach($location in @($launcherShortcut,(Join-Path $menuDirectory 'Codex with Portraits.lnk'))){New-PortraitShortcut $location $launcher 'launch' $destination $icon;$createdShortcuts.Add($location)}
        foreach($control in @(@('Enable portraits.lnk','enable'),@('Disable portraits.lnk','disable'))){
            $location=Join-Path $controlDirectory $control[0];New-PortraitShortcut $location $launcher $control[1] $destination $icon;$createdShortcuts.Add($location)
        }
        $location=Join-Path $controlDirectory 'Uninstall portraits.lnk'
        New-PortraitShortcut $location (Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe') ('-NoLogo -NoProfile -ExecutionPolicy Bypass -File "'+(Join-Path $destination 'Uninstall.ps1')+'"') $destination $icon;$createdShortcuts.Add($location)
        if($StartWithWindows){New-PortraitShortcut $startupShortcut $launcher 'launch' $destination $icon;$createdShortcuts.Add($startupShortcut)}
    }
    Write-PortraitJson (Join-Path $destination 'installation.json') @{schema=1;product='CodexPortraitsPortable';version=$package.version;installRoot=$destination;createdUtc=[DateTime]::UtcNow.ToString('o');files=@($files.file);shortcuts=@($createdShortcuts.ToArray());shortcutDirectories=@($createdDirectories.ToArray());status='installed'}
    Write-Output ('Installed to '+$destination)
    Write-Output 'Use Codex with Portraits to open Codex. For taskbar use, pin that launcher as described in START-HERE.txt.'
} catch {
    # Remove only shortcuts created in this attempt. Keep the marked installation
    # for inspection/uninstall if a later setup step failed; never delete a tree.
    foreach($link in $createdShortcuts){if(Test-Path -LiteralPath $link){Remove-Item -LiteralPath $link}}
    foreach($directory in $createdDirectories){if((Test-Path -LiteralPath $directory) -and @(Get-ChildItem -LiteralPath $directory -Force).Count -eq 0){Remove-Item -LiteralPath $directory}}
    if($createdInstall){Write-Warning ('Setup stopped. Files created only by this attempt remain in '+$destination+'. If installation.json and Uninstall.ps1 exist, run Uninstall after Codex is closed. Otherwise remove only this newly created dedicated folder manually.')}
    throw
}
if(!$NoLaunch){Start-Process -FilePath (Join-Path $destination 'Codex Portrait.exe') -ArgumentList 'launch' -WorkingDirectory $destination -WindowStyle Hidden}

[CmdletBinding()]param([switch]$KeepFiles)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'Portable.Common.ps1')
$taskRoot=[IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\')
$taskInstall=Get-PortraitInstall $taskRoot
$taskConfig=Read-PortraitJson (Join-Path $taskRoot 'connection.json')
# Full quit also removes the local debug launch flags. Never close Codex here.
if(@(Get-PortraitAppProcesses $taskConfig.installedExe $taskConfig.profile).Count -gt 0){throw 'Fully quit Codex first, then run Uninstall again. Use Disable portraits if you want to keep Codex open.'}
if($taskInstall.status -ne 'uninstalling'){
    Write-PortraitJson (Join-Path $taskRoot 'state\preferences.json') @{automatic=$false;updatedUtc=[DateTime]::UtcNow.ToString('o')}
    Stop-PortraitHelper $taskRoot
}
$taskShell=New-Object -ComObject WScript.Shell
foreach($taskLink in $taskInstall.shortcuts){
    if(!(Test-Path -LiteralPath $taskLink)){continue}
    $taskShortcut=$taskShell.CreateShortcut($taskLink)
    if(([string]$taskShortcut.TargetPath).StartsWith($taskRoot+'\',[StringComparison]::OrdinalIgnoreCase) -or ([string]$taskShortcut.Arguments).Contains((Join-Path $taskRoot 'Uninstall.ps1'))){Remove-Item -LiteralPath $taskLink}
}
foreach($taskDirectory in $taskInstall.shortcutDirectories){if((Test-Path -LiteralPath $taskDirectory) -and @(Get-ChildItem -LiteralPath $taskDirectory -Force).Count -eq 0){Remove-Item -LiteralPath $taskDirectory}}
if($KeepFiles){Write-Output 'Disabled and removed the portable shortcuts. Local files/settings retained.';return}
$taskInstall.status='uninstalling'
Write-PortraitJson (Join-Path $taskRoot 'installation.json') $taskInstall
# Validate every deletion before deleting any file. Unknown user-added files are
# preserved. No recursive deletion, registry changes, or app/profile deletion.
$taskOwned=@($taskInstall.files)+@('connection.json','installation.json','state\effects.json','state\appearance.json','state\preferences.json','state\controller.json','state\app.json','state\enable-progress.json','state\stop.request','state\controller.log','state\errors.log')
$taskPaths=@($taskOwned|ForEach-Object{Get-PortraitChildPath $taskRoot $_}|Select-Object -Unique)
# Keep enough of the uninstaller to retry a partially completed removal.
$taskLast=@('Portable.Common.ps1','Uninstall.ps1','connection.json','installation.json')|ForEach-Object{Get-PortraitChildPath $taskRoot $_}
$taskNodePath=Get-PortraitChildPath $taskRoot 'runtime\node.exe'
Remove-PortraitOwnedFile $taskNodePath
foreach($taskFile in $taskPaths){if($taskFile -notin $taskLast){Remove-PortraitOwnedFile $taskFile}}
foreach($taskFile in $taskLast){Remove-PortraitOwnedFile $taskFile}
$taskFolders=New-Object 'Collections.Generic.HashSet[string]' ([StringComparer]::OrdinalIgnoreCase)
foreach($taskFile in $taskPaths){
    $taskParent=Split-Path $taskFile
    while($taskParent -and $taskParent -ne $taskRoot){
        if(!$taskParent.StartsWith($taskRoot+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Unexpected folder outside the installation.'}
        $null=$taskFolders.Add($taskParent);$taskParent=Split-Path $taskParent
    }
}
foreach($taskFolder in @($taskFolders|Sort-Object Length -Descending)){
    if((Test-Path -LiteralPath $taskFolder -PathType Container) -and @(Get-ChildItem -LiteralPath $taskFolder -Force).Count -eq 0){Remove-Item -LiteralPath $taskFolder}
}
if(@(Get-ChildItem -LiteralPath $taskRoot -Force).Count -eq 0){Remove-Item -LiteralPath $taskRoot;Write-Output 'Uninstalled. Codex, its original shortcuts, your chats and native pet selection are preserved.'}
else{Write-Output ('Uninstalled the tracked files. Unrecognized or user-added files were preserved in '+$taskRoot)}
Write-Output 'If you pinned the portrait launcher, unpin that icon and use the original Codex Start-menu entry.'

param([int]$WaitForProcess=0,[string]$ResumeThread='')
$ErrorActionPreference='Stop'
$taskBundle=[IO.Path]::GetFullPath($PSScriptRoot)
. (Join-Path $taskBundle 'Portable.Common.ps1')
$taskConfig=Read-PortraitJson (Join-Path $taskBundle 'connection.json')
$taskState=$taskConfig.stateDirectory
New-Item -ItemType Directory -Force -Path $taskState | Out-Null
$env:CODEX_HOME=$taskConfig.codexHome
$env:CODEX_HOME=$taskConfig.codexHome
$taskNode=$taskConfig.node
if(!(Test-Path -LiteralPath $taskNode)){throw 'Bundled Node is missing. Reinstall this portable package.'}
$taskScript=Join-Path $taskBundle 'normal-controller.cjs'
$taskStop=Join-Path $taskState 'stop.request'
if(Test-Path -LiteralPath $taskStop){Remove-Item -LiteralPath $taskStop}
if($WaitForProcess -gt 0){
    Write-PortraitJson (Join-Path $taskState 'enable-progress.json') @{phase='waiting-for-app-exit';oldPid=$WaitForProcess;startedUtc=[DateTime]::UtcNow.ToString('o')}
    $taskDeadline=[DateTime]::UtcNow.AddMinutes(5)
    while(Get-Process -Id $WaitForProcess -ErrorAction SilentlyContinue){
        if(Test-Path -LiteralPath $taskStop){return}
        if([DateTime]::UtcNow -gt $taskDeadline){throw 'Timed out waiting for Codex to quit. No process was forced closed.'}
        Start-Sleep -Milliseconds 500
    }
    Start-Sleep -Milliseconds 1000
}
$taskExisting=@(Get-CimInstance Win32_Process | Where-Object {
    $_.ExecutablePath -eq $taskConfig.installedExe -and $_.CommandLine -notmatch '--type=' -and
    ($_.CommandLine -notmatch '--user-data-dir' -or $_.CommandLine.Contains($taskConfig.profile)) -and
    $null -ne (Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue)
})
if($taskExisting.Count -gt 1){throw 'More than one normal app process matched; refusing to guess.'}
if($taskExisting.Count -eq 1){
    $taskPid=$taskExisting[0].ProcessId
    if($taskExisting[0].CommandLine -notmatch '--remote-debugging-port'){
        Add-Type -AssemblyName System.Windows.Forms
        [Windows.Forms.MessageBox]::Show('Codex needs one restart for portraits. Save any work and quit Codex normally. This helper will wait up to five minutes, then reopen it with portraits. Nothing is forced closed.','Codex Portraits')|Out-Null
        & $PSCommandPath -WaitForProcess $taskPid -ResumeThread $ResumeThread
        return
    }
}else{
    # Production app, ordinary profile, ordinary CODEX_HOME, no build-flavor override.
    $taskArgs=@(('"--user-data-dir='+$taskConfig.profile+'"'),'--remote-debugging-address=127.0.0.1','--remote-debugging-port=0')
    if($ResumeThread){
        if($ResumeThread -notmatch '^[0-9a-fA-F-]{36}$'){throw 'Invalid thread ID'}
        $taskArgs+=('codex://threads/'+$ResumeThread)
    }
    $taskApp=Start-Process -FilePath $taskConfig.appAlias -ArgumentList $taskArgs -WindowStyle Hidden -PassThru
    $taskPid=$taskApp.Id
}
Write-PortraitJson (Join-Path $taskState 'app.json') @{pid=$taskPid;exe=$taskConfig.installedExe;profile=$taskConfig.profile;launchedUtc=[DateTime]::UtcNow.ToString('o')}
$taskControllerState=Join-Path $taskState 'controller.json'
if(Test-Path -LiteralPath $taskControllerState){
    $taskOld=Read-PortraitJson $taskControllerState
    $taskOldProcess=Get-CimInstance Win32_Process -Filter "ProcessId=$($taskOld.pid)" -ErrorAction SilentlyContinue
    if($taskOldProcess -and ([string]$taskOldProcess.CommandLine).Contains($taskScript) -and (Get-Process -Id $taskOld.pid -ErrorAction SilentlyContinue)){
        if(([DateTime]::UtcNow-[DateTime]::Parse($taskOld.updatedUtc).ToUniversalTime()).TotalSeconds -lt 35){
            Write-Output 'The normal-app portrait controller is already running.'
            return
        }
        # A stale helper must not prevent a future launch from reattaching.
        & $taskNode $taskScript remove
        Stop-Process -Id $taskOld.pid -ErrorAction SilentlyContinue
    }
}
# Launch outside the calling terminal/tool's process job so it also survives
# when Enable is run from Codex itself. This creates a temporary user process,
# not a scheduled task, Windows service, or startup item.
$taskStartup=New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ShowWindow=[uint16]0}
$taskCommand='"'+$taskNode+'" "'+$taskScript+'" watch'
$taskCommand='cmd.exe /d /s /c "'+$taskCommand+' <nul >>"'+(Join-Path $taskState 'controller.log')+'" 2>&1"'
$taskLaunch=Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$taskCommand;CurrentDirectory=$taskBundle;ProcessStartupInformation=$taskStartup}
if($taskLaunch.ReturnValue -ne 0){throw "Could not launch the portrait controller: $($taskLaunch.ReturnValue)"}
Write-PortraitJson (Join-Path $taskState 'enable-progress.json') @{phase='controller-started';appPid=$taskPid;updatedUtc=[DateTime]::UtcNow.ToString('o')}
Write-Output 'Portrait loader started for your normal installed Codex app.'

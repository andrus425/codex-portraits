param([int]$WaitForProcess=0,[string]$ResumeThread='')
$ErrorActionPreference='Stop'
$taskBundle=[IO.Path]::GetFullPath($PSScriptRoot)
. (Join-Path $taskBundle 'Portrait.Startup.ps1')
$taskConfig=Read-StartupJson (Join-Path $taskBundle 'connection.json')
$taskState=$taskConfig.stateDirectory
if(!$taskState){$taskState=Join-Path $taskBundle 'state'}
New-Item -ItemType Directory -Force -Path $taskState|Out-Null
if($taskConfig.PSObject.Properties['codexHome'] -and $taskConfig.codexHome){$env:CODEX_HOME=$taskConfig.codexHome}
$taskNode=$taskConfig.node
if(!(Test-Path -LiteralPath $taskNode)){throw 'The configured Node runtime is missing. Reinstall the portrait helper.'}
$taskScript=Join-Path $taskBundle 'normal-controller.cjs'
$taskStop=Join-Path $taskState 'stop.request'
if(Test-Path -LiteralPath $taskStop){Remove-Item -LiteralPath $taskStop}
$taskExisting=@(Get-StartupAppProcesses $taskConfig)
if($taskExisting.Count -gt 1){throw 'More than one Codex process matched this profile; no app was changed.'}
if($taskExisting.Count -eq 1){
    $taskPid=[int]$taskExisting[0].ProcessId
    $taskReady=Test-StartupDebugReady $taskConfig $taskPid
    if(!$taskReady -and $taskExisting[0].CommandLine -match '--remote-debugging-port'){
        $taskDeadline=[DateTime]::UtcNow.AddSeconds(8)
        while(!$taskReady -and [DateTime]::UtcNow -lt $taskDeadline){if(Test-Path -LiteralPath $taskStop){return};Start-Sleep -Milliseconds 250;$taskReady=Test-StartupDebugReady $taskConfig $taskPid}
    }
    if(!$taskReady){
        Write-StartupJson (Join-Path $taskState 'enable-progress.json') @{phase='requesting-normal-restart';oldPid=$taskPid;updatedUtc=[DateTime]::UtcNow.ToString('o')}
        if(!(Request-StartupAppQuit $taskConfig $taskExisting[0])){Write-Output 'Opened the existing Codex window. Portrait restart was declined.';return}
        $taskExisting=@()
    }else{
        $null=Open-StartupApp $taskConfig $ResumeThread
    }
}
if($taskExisting.Count -eq 0){
    $null=Open-StartupApp $taskConfig $ResumeThread -WithPortraits
    $taskDeadline=[DateTime]::UtcNow.AddSeconds(25)
    do{
        if(Test-Path -LiteralPath $taskStop){return}
        $taskFound=@(Get-StartupAppProcesses $taskConfig)
        if($taskFound.Count -gt 1){throw 'More than one Codex process appeared for this profile.'}
        if($taskFound.Count -eq 1){$taskPid=[int]$taskFound[0].ProcessId;if(Test-StartupDebugReady $taskConfig $taskPid){break}}
        Start-Sleep -Milliseconds 250
    }while([DateTime]::UtcNow -lt $taskDeadline)
    if($taskFound.Count -ne 1 -or !(Test-StartupDebugReady $taskConfig $taskPid)){throw 'Codex opened but its local portrait connection did not become ready. Retry Codex with Portraits.'}
}
Write-StartupJson (Join-Path $taskState 'app.json') @{pid=$taskPid;exe=$taskConfig.installedExe;profile=$taskConfig.profile;launchedUtc=[DateTime]::UtcNow.ToString('o')}
$taskControllerState=Join-Path $taskState 'controller.json'
if(Test-Path -LiteralPath $taskControllerState){
    $taskOld=Read-StartupJson $taskControllerState
    $taskOldProcess=Get-CimInstance Win32_Process -Filter "ProcessId=$($taskOld.pid)" -ErrorAction SilentlyContinue
    if($taskOldProcess -and [string]::Equals([string]$taskOldProcess.ExecutablePath,$taskNode,[StringComparison]::OrdinalIgnoreCase) -and ([string]$taskOldProcess.CommandLine).Contains($taskScript)){
        if($taskOld.phase -eq 'attached' -and $taskOld.appPid -eq $taskPid -and ([DateTime]::UtcNow-[DateTime]::Parse($taskOld.updatedUtc).ToUniversalTime()).TotalSeconds -lt 35){Write-Output 'Activated Codex; the portrait controller is already running.';return}
        & $taskNode $taskScript remove
        if($LASTEXITCODE -ne 0){throw 'The previous portrait helper could not restore its appearance state.'}
        Stop-Process -Id $taskOld.pid -ErrorAction SilentlyContinue
    }
}
$taskStartup=New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ShowWindow=[uint16]0}
$taskCommand='"'+$taskNode+'" "'+$taskScript+'" watch'
$taskCommand='cmd.exe /d /s /c "'+$taskCommand+' <nul >>"'+(Join-Path $taskState 'controller.log')+'" 2>&1"'
$taskLaunch=Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{CommandLine=$taskCommand;CurrentDirectory=$taskBundle;ProcessStartupInformation=$taskStartup}
if($taskLaunch.ReturnValue -ne 0){throw "Could not launch the portrait controller: $($taskLaunch.ReturnValue)"}
Write-StartupJson (Join-Path $taskState 'enable-progress.json') @{phase='controller-started';appPid=$taskPid;updatedUtc=[DateTime]::UtcNow.ToString('o')}
Write-Output 'Portrait loader started for your normal installed Codex app.'

$ErrorActionPreference='Stop'
Set-StrictMode -Version 2
$source=Join-Path (Split-Path $PSScriptRoot) 'payload'
$fixture=Join-Path (Join-Path (Split-Path $PSScriptRoot) '.cache') ('startup-fix-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $fixture -Force|Out-Null
. (Join-Path $source 'Portrait.Startup.ps1')
$config=[pscustomobject]@{installedExe='C:\Fixture App\ChatGPT.exe';profile='C:\Profile spaces ü';appAlias='C:\Fixture App\alias.exe';node=(Get-Command node).Source;stateDirectory=(Join-Path $fixture 'state');codexHome=(Join-Path $fixture 'home')}
New-Item -ItemType Directory -Path $config.stateDirectory,$config.codexHome|Out-Null
$global:StartupFakeProcesses=@()
$global:StartupHelperProcess=$null
function global:Get-CimInstance {param($ClassName,$Filter,$ErrorAction) if($Filter -like 'ProcessId=*'){$global:StartupHelperProcess}else{@($global:StartupFakeProcesses)}}
$results=New-Object Collections.Generic.List[object]
function Assert($Value,[string]$Message){if(!$Value){throw $Message}}
function Pass([string]$Test){$results.Add([pscustomobject]@{test=$Test;pass=$true});Write-Output ('PASS '+$Test)}
function Candidate([int]$Id,[string]$Command,[string]$Exe=$config.installedExe){[pscustomobject]@{ProcessId=$Id;ExecutablePath=$Exe;CommandLine=$Command}}
$global:StartupFakeProcesses=@((Candidate 11 ('"x" "--user-data-dir='+$config.profile+'"')),(Candidate 12 ('"x" "--user-data-dir='+$config.profile+' sibling"')),(Candidate 13 ('"x" --type=renderer "--user-data-dir='+$config.profile+'"')),(Candidate 14 ('"x" "--user-data-dir='+$config.profile+'"') 'C:\Other\ChatGPT.exe'))
Assert (@(Get-StartupAppProcesses $config).Count -eq 1) 'Process selection crossed profile/renderer/executable boundaries'
Assert ((Get-StartupAppProcesses $config).ProcessId -eq 11) 'Wrong app matched'
Pass 'Exact executable and quoted profile match excludes sibling profiles, renderers and unrelated executables'
$global:StartupFakeProcesses=@((Candidate 21 ('"x" --user-data-dir="'+$config.profile+'"')))
Assert ((Get-StartupAppProcesses $config).ProcessId -eq 21) 'Alternate Windows quoting failed'
Pass 'Alternate Windows profile quoting and Unicode are supported'
Copy-Item -LiteralPath (Join-Path $source 'Enable-Normal.ps1') -Destination $fixture
Write-StartupJson (Join-Path $fixture 'connection.json') $config
[IO.File]::WriteAllText((Join-Path $fixture 'normal-controller.cjs'),'// fixture only')
$helper=[IO.File]::ReadAllText((Join-Path $source 'Portrait.Startup.ps1'))
$mock=@'
function Get-StartupAppProcesses($Config){@($global:StartupFakeProcesses)}
function Test-StartupDebugReady($Config,[int]$AppPid){return $global:StartupReady}
function Open-StartupApp($Config,[string]$ResumeThread='', [switch]$WithPortraits){$global:StartupOpens.Add([pscustomobject]@{portraits=[bool]$WithPortraits;resume=$ResumeThread});if($WithPortraits){$global:StartupFakeProcesses=@([pscustomobject]@{ProcessId=31;ExecutablePath=$Config.installedExe;CommandLine='app --remote-debugging-port=0'});$global:StartupReady=$true};[pscustomobject]@{Id=31}}
function Request-StartupAppQuit($Config,$Candidate){$global:StartupQuits++;if($global:StartupDecline){return $false};$global:StartupFakeProcesses=@();return $true}
'@
[IO.File]::WriteAllText((Join-Path $fixture 'Portrait.Startup.ps1'),$helper+"`n"+$mock,[Text.UTF8Encoding]::new($false))
$global:StartupOpens=New-Object Collections.Generic.List[object]
$global:StartupReady=$true;$global:StartupDecline=$false;$global:StartupQuits=0;$global:StartupHelpers=0
function global:New-CimInstance {param($ClassName,[switch]$ClientOnly,$Property) [pscustomobject]$Property}
function global:Invoke-CimMethod {param($ClassName,$MethodName,$Arguments) $global:StartupHelpers++;[pscustomobject]@{ReturnValue=0}}
$global:StartupFakeProcesses=@()
& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null
Assert ($global:StartupOpens.Count -eq 1 -and $global:StartupOpens[0].portraits) 'Cold launch lacked portrait flags'
Assert ($global:StartupHelpers -eq 1 -and $global:StartupQuits -eq 0) 'Cold launch recovery/helper count incorrect'
Assert ((Read-StartupJson (Join-Path $fixture 'state\app.json')).pid -eq 31) 'Actual app PID not saved'
Pass 'Cold launch requests debug-enabled Codex once and attaches one hidden helper'
$global:StartupOpens.Clear();$global:StartupHelpers=0;$global:StartupReady=$false
$global:StartupFakeProcesses=@((Candidate 41 'app'))
& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null
Assert ($global:StartupQuits -eq 1 -and $global:StartupOpens.Count -eq 1 -and $global:StartupOpens[0].portraits) 'Background instance was not gracefully replaced'
Pass 'An existing non-debug app requests a normal restart and relaunches with portrait flags without a five-minute wait'
$global:StartupOpens.Clear();$global:StartupHelpers=0;$global:StartupReady=$false;$global:StartupDecline=$true
$global:StartupFakeProcesses=@((Candidate 42 'app'))
& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null
Assert ($global:StartupOpens.Count -eq 0 -and $global:StartupHelpers -eq 0) 'Declined restart launched or attached a helper'
Pass 'Declining an open-window restart does not replace the app or start a portrait controller'
$global:StartupOpens.Clear();$global:StartupHelpers=0;$global:StartupReady=$true;$global:StartupDecline=$false
$global:StartupFakeProcesses=@((Candidate 43 'app --remote-debugging-port=0'))
& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null
Assert ($global:StartupOpens.Count -eq 1 -and !$global:StartupOpens[0].portraits) 'Warm launch did not activate the existing app'
Pass 'Warm launch activates the existing window instead of leaving it hidden'
$global:StartupOpens.Clear();$global:StartupHelpers=0
$global:StartupHelperProcess=[pscustomobject]@{ProcessId=91;ExecutablePath=$config.node;CommandLine=('"'+(Join-Path $fixture 'normal-controller.cjs')+'" watch')}
Write-StartupJson (Join-Path $fixture 'state\controller.json') @{pid=91;phase='attached';appPid=43;updatedUtc=[DateTime]::UtcNow.ToString('o')}
& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null
Assert ($global:StartupOpens.Count -eq 1 -and $global:StartupHelpers -eq 0) 'Healthy controller was duplicated or app activation skipped'
Pass 'A healthy existing controller is reused while the app window is still activated'
$global:StartupFakeProcesses=@((Candidate 43 'app'),(Candidate 44 'app'))
$failed=$false;try{& (Join-Path $fixture 'Enable-Normal.ps1')|Out-Null}catch{$failed=$_.Exception.Message -like 'More than one*'}
Assert $failed 'Ambiguous app selection did not fail safely'
Pass 'Ambiguous app matches are rejected without choosing a process to close'
$text=[IO.File]::ReadAllText((Join-Path $source 'Portrait.Startup.ps1'))
Assert ($text.Contains('RmShutdown(session,0,IntPtr.Zero)') -and !$text.Contains('RmShutdown(session,1,')) 'Shutdown request uses force flags'
Pass 'Native restart path passes zero force flags to Windows Restart Manager'
Write-StartupJson (Join-Path $fixture 'STARTUP-FIX-VALIDATION.json') @{results=@($results.ToArray());fixtureOnly=$true;completedUtc=[DateTime]::UtcNow.ToString('o')}
Write-Output ('Passed '+$results.Count+' startup checks.')

# Startup coordination shared by installed and portable launchers.
function Read-StartupJson([string]$Path){[IO.File]::ReadAllText($Path,[Text.Encoding]::UTF8)|ConvertFrom-Json}
function Write-StartupJson([string]$Path,$Value){[IO.File]::WriteAllText($Path,($Value|ConvertTo-Json -Depth 20),[Text.UTF8Encoding]::new($false))}
function Get-StartupAppProcesses($Config){
    @(Get-CimInstance Win32_Process -Filter "Name='ChatGPT.exe'" | Where-Object {
        $p=$_
        if(![string]::Equals([string]$p.ExecutablePath,[string]$Config.installedExe,[StringComparison]::OrdinalIgnoreCase) -or $p.CommandLine -match '--type='){return $false}
        $m=[regex]::Match([string]$p.CommandLine,'"--user-data-dir=([^"]+)"|--user-data-dir="([^"]+)"|--user-data-dir=([^\s"]+)')
        if($m.Success){$actual=(@(1,2,3)|ForEach-Object {$m.Groups[$_].Value}|Where-Object {$_}|Select-Object -First 1);return [string]::Equals($actual,[string]$Config.profile,[StringComparison]::OrdinalIgnoreCase)}
        return [string]::Equals([string]$Config.profile,(Join-Path $env:APPDATA 'Codex\web\Codex'),[StringComparison]::OrdinalIgnoreCase)
    })
}
function Test-StartupDebugReady($Config,[int]$AppPid){
    $file=Join-Path $Config.profile 'DevToolsActivePort'
    if(!(Test-Path -LiteralPath $file)){return $false}
    try{
        $port=0;if(![int]::TryParse(([IO.File]::ReadAllLines($file)[0]),[ref]$port) -or $port -lt 1 -or $port -gt 65535){return $false}
        $pattern='^\s*TCP\s+127\.0\.0\.1:'+ $port +'\s+\S+\s+LISTENING\s+'+$AppPid+'\s*$'
        if(!(@(& netstat.exe -ano -p tcp)|Where-Object {$_ -match $pattern})){return $false}
        $response=Invoke-WebRequest -UseBasicParsing -Uri ('http://127.0.0.1:'+$port+'/json/version') -TimeoutSec 2
        return ($response.StatusCode -eq 200 -and ($response.Content|ConvertFrom-Json).webSocketDebuggerUrl -match '^ws://127\.0\.0\.1:')
    }catch{return $false}
}
function Initialize-StartupNative {
    if('CodexPortraitStartupNative' -as [type]){return}
    Add-Type -TypeDefinition @'
using System;using System.Diagnostics;using System.Text;using System.Runtime.InteropServices;
public static class CodexPortraitStartupNative {
 [StructLayout(LayoutKind.Sequential)]public struct UniqueProcess{public int pid;public System.Runtime.InteropServices.ComTypes.FILETIME started;}
 [DllImport("rstrtmgr.dll",CharSet=CharSet.Unicode)]static extern int RmStartSession(out uint session,int flags,StringBuilder key);
 [DllImport("rstrtmgr.dll",CharSet=CharSet.Unicode)]static extern int RmRegisterResources(uint session,uint files,string[] names,uint apps,UniqueProcess[] processes,uint services,string[] serviceNames);
 [DllImport("rstrtmgr.dll")]static extern int RmShutdown(uint session,uint flags,IntPtr callback);
 [DllImport("rstrtmgr.dll")]static extern int RmEndSession(uint session);
 delegate bool WindowCallback(IntPtr hwnd,IntPtr data);
 [DllImport("user32.dll")]static extern bool EnumWindows(WindowCallback callback,IntPtr data);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr hwnd,out uint pid);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr hwnd);
 [DllImport("user32.dll")]static extern bool IsIconic(IntPtr hwnd);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr hwnd,StringBuilder value,int length);
 public static bool HasUserWindow(int pid){bool found=false;EnumWindows((h,d)=>{uint owner;GetWindowThreadProcessId(h,out owner);if(owner==(uint)pid&&(IsWindowVisible(h)||IsIconic(h))){var name=new StringBuilder(128);GetClassName(h,name,128);if(name.ToString()=="Chrome_WidgetWin_1")found=true;}return true;},IntPtr.Zero);return found;}
 public static int RequestQuit(int pid,long expectedStart){
  using(var process=Process.GetProcessById(pid)){
   long started=process.StartTime.ToUniversalTime().ToFileTimeUtc();if(started!=expectedStart)throw new InvalidOperationException("App process changed before restart.");
   var unique=new UniqueProcess{pid=pid,started=new System.Runtime.InteropServices.ComTypes.FILETIME{dwLowDateTime=(int)(started&0xffffffff),dwHighDateTime=(int)(started>>32)}};
   uint session;int result=RmStartSession(out session,0,new StringBuilder(33));if(result!=0)return result;
   try{result=RmRegisterResources(session,0,null,1,new[]{unique},0,null);if(result!=0)return result;
    // Zero flags: request normal shutdown, never RmForceShutdown.
    return RmShutdown(session,0,IntPtr.Zero);
   }finally{RmEndSession(session);}
  }
 }
}
'@
}
function Open-StartupApp($Config,[string]$ResumeThread='', [switch]$WithPortraits){
    $arguments=@(('"--user-data-dir='+$Config.profile+'"'))
    if($WithPortraits){$arguments+=@('--remote-debugging-address=127.0.0.1','--remote-debugging-port=0')}
    if($ResumeThread){if($ResumeThread -notmatch '^[0-9a-fA-F-]{36}$'){throw 'Invalid chat ID'};$arguments+=('codex://threads/'+$ResumeThread)}
    Start-Process -FilePath $Config.appAlias -ArgumentList $arguments -WindowStyle Normal -PassThru
}
function Request-StartupAppQuit($Config,$Candidate){
    $current=@(Get-StartupAppProcesses $Config|Where-Object {$_.ProcessId -eq $Candidate.ProcessId})
    if($current.Count -ne 1){throw 'The matched Codex app changed; retry the launcher.'}
    $process=Get-Process -Id $Candidate.ProcessId -ErrorAction Stop
    $started=$process.StartTime.ToUniversalTime().ToFileTimeUtc()
    # Startup registration can expose a PID before Electron has a message loop.
    $age=([DateTime]::UtcNow-$process.StartTime.ToUniversalTime()).TotalMilliseconds
    if($age -lt 3000){Start-Sleep -Milliseconds ([int](3000-$age))}
    if($process.HasExited){return $true}
    Initialize-StartupNative
    if([CodexPortraitStartupNative]::HasUserWindow($process.Id)){
        $null=Open-StartupApp $Config
        Add-Type -AssemblyName System.Windows.Forms
        $answer=[Windows.Forms.MessageBox]::Show('Codex is already open without portrait support. Finish any running work first. Restart Codex now to enable portraits?','Codex Portraits',[Windows.Forms.MessageBoxButtons]::YesNo,[Windows.Forms.MessageBoxIcon]::Question,[Windows.Forms.MessageBoxDefaultButton]::Button2)
        if($answer -ne [Windows.Forms.DialogResult]::Yes){return $false}
    }
    $result=[CodexPortraitStartupNative]::RequestQuit($process.Id,$started)
    if($result -ne 0 -or !$process.WaitForExit(10000)){throw ('Codex did not accept a normal restart (Windows code '+$result+'). Use Codex File > Quit after finishing current work, then open Codex with Portraits again. Nothing was force-closed.')}
    return $true
}

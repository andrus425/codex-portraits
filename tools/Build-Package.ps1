[CmdletBinding()]
param([string]$OutputDirectory)
$ErrorActionPreference='Stop'
Set-StrictMode -Version 2
$repo=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
function Read-BuildJson([string]$File){[IO.File]::ReadAllText($File,[Text.Encoding]::UTF8)|ConvertFrom-Json}
function Write-BuildJson([string]$File,$Value){[IO.File]::WriteAllText($File,($Value|ConvertTo-Json -Depth 20),[Text.UTF8Encoding]::new($false))}
function Build-Child([string]$Root,[string]$Relative){
    $base=[IO.Path]::GetFullPath($Root).TrimEnd('\')+'\'
    if([IO.Path]::IsPathRooted($Relative) -or $Relative.Contains(':')){throw 'Expected a relative package path.'}
    $result=[IO.Path]::GetFullPath((Join-Path $base $Relative))
    if(!$result.StartsWith($base,[StringComparison]::OrdinalIgnoreCase)){throw 'Package path escapes its folder.'}
    return $result
}
$package=Read-BuildJson (Join-Path $repo 'PACKAGE.json')
$files=Read-BuildJson (Join-Path $repo 'PACKAGE-FILES.json')
$name='Codex-Portraits-Windows-'+$package.version
if(!$OutputDirectory){$OutputDirectory=Join-Path $repo ('dist\build-'+[Guid]::NewGuid().ToString('N'))}
$output=[IO.Path]::GetFullPath($OutputDirectory)
if(Test-Path -LiteralPath $output){throw 'Use a new output directory; existing build files are never overwritten.'}
$cache=Join-Path $repo '.cache\node'
New-Item -ItemType Directory -Path $cache -Force|Out-Null
$uri=[Uri]$package.node.source
if($uri.Scheme -ne 'https' -or $uri.Host -ne 'nodejs.org'){throw 'Expected the pinned official nodejs.org download.'}
$archive=Join-Path $cache ([IO.Path]::GetFileName($uri.AbsolutePath))
if(!(Test-Path -LiteralPath $archive)){
    [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -UseBasicParsing -Uri $uri.AbsoluteUri -OutFile $archive
}
if((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $package.node.archiveSHA256){throw 'Official Node archive checksum mismatch. The cache file was retained for inspection.'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead($archive)
$node=Join-Path $cache ('node-'+$package.node.version+'.exe')
try{
    $entry=$zip.GetEntry(('node-v'+$package.node.version+'-win-x64/node.exe'))
    if(!$entry){throw 'Official Node archive does not contain the expected executable.'}
    $inputStream=$entry.Open();$outputStream=[IO.File]::Create($node)
    try{$inputStream.CopyTo($outputStream)}finally{$outputStream.Dispose();$inputStream.Dispose()}
}finally{$zip.Dispose()}
if((Get-FileHash -LiteralPath $node -Algorithm SHA256).Hash -ne $package.node.exeSHA256){throw 'Extracted Node executable checksum mismatch.'}
$stage=Join-Path $output $name
New-Item -ItemType Directory -Path $stage -Force|Out-Null
foreach($relative in $files){
    $from=if($relative -eq 'payload/runtime/node.exe'){$node}else{Build-Child $repo $relative}
    if(!(Test-Path -LiteralPath $from -PathType Leaf)){throw ('Missing release source: '+$relative)}
    $to=Build-Child $stage $relative
    New-Item -ItemType Directory -Path (Split-Path $to) -Force|Out-Null
    Copy-Item -LiteralPath $from -Destination $to
}
$payload=Join-Path $stage 'payload'
$payloadManifest=@(Get-ChildItem -LiteralPath $payload -Recurse -File|ForEach-Object{
    @{file=$_.FullName.Substring($payload.Length+1).Replace('\','/');bytes=$_.Length;sha256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
}|Sort-Object {$_.file})
Write-BuildJson (Join-Path $stage 'PAYLOAD-MANIFEST.json') $payloadManifest
$packageManifest=@(Get-ChildItem -LiteralPath $stage -Recurse -File|ForEach-Object{
    @{file=$_.FullName.Substring($stage.Length+1).Replace('\','/');bytes=$_.Length;sha256=(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()}
}|Sort-Object {$_.file})
Write-BuildJson (Join-Path $stage 'PACKAGE-MANIFEST.json') @{algorithm='SHA-256';files=$packageManifest}
$destination=Join-Path $output ($name+'.zip')
Compress-Archive -LiteralPath $stage -DestinationPath $destination -CompressionLevel Optimal
$digest=(Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText(($destination+'.sha256'),($digest+' *'+$name+".zip`n"),[Text.Encoding]::ASCII)
Write-Output ('Package: '+$destination)
Write-Output ('SHA-256: '+$digest)

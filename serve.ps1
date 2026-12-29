# A tiny web server for viewing UniKit on this computer. Started by start.bat.
# Pages must come from http:// because browsers block module scripts on file://.
param([int]$Port = 8000, [switch]$NoBrowser)

$root = [IO.Path]::GetFullPath($PSScriptRoot)
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.webp' = 'image/webp'; '.woff2' = 'font/woff2'
  '.md' = 'text/plain; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'
}

# If the port is busy, try the next one.
$server = $null
foreach ($try in $Port..($Port + 20)) {
  $candidate = New-Object Net.HttpListener
  $candidate.Prefixes.Add("http://localhost:$try/")
  try { $candidate.Start(); $server = $candidate; $Port = $try; break } catch { }
}
if (-not $server) { Write-Host 'No free port was found.'; exit 1 }

Write-Host "UniKit is running at http://localhost:$Port/"
Write-Host 'Keep this window open. Close it when you are finished.'
if (-not $NoBrowser) { Start-Process "http://localhost:$Port/" }

while ($server.IsListening) {
  $context = $server.GetContext()
  $response = $context.Response
  try {
    $path = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath)
    if ($path.EndsWith('/')) { $path += 'index.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/')))
    $isInside = $file.StartsWith($root + [IO.Path]::DirectorySeparatorChar)
    if ($isInside -and [IO.File]::Exists($file)) {
      $type = $types[[IO.Path]::GetExtension($file).ToLower()]
      if (-not $type) { $type = 'application/octet-stream' }
      $bytes = [IO.File]::ReadAllBytes($file)
      $response.ContentType = $type
      $response.Headers.Add('Cache-Control', 'no-cache')
    } else {
      $response.StatusCode = 404
      $bytes = [Text.Encoding]::UTF8.GetBytes('Not found')
    }
    $response.ContentLength64 = $bytes.Length
    if ($context.Request.HttpMethod -ne 'HEAD') { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
  } catch {
    Write-Host "Skipped a request: $($_.Exception.Message)"
  } finally {
    try { $response.Close() } catch { }
  }
}

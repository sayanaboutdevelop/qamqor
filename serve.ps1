param(
  [int]$Port = 3000,
  [string]$Root = (Get-Location).Path
)

$listener = [System.Net.HttpListener]::new()
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)

try {
  $listener.Start()
  Write-Host "Serving $Root on $prefix" -ForegroundColor Green

  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $path = $ctx.Request.Url.AbsolutePath
      if ([string]::IsNullOrWhiteSpace($path) -or $path -eq "/") {
        $path = "/index.html"
      }

      $localPath = Join-Path $Root ($path.TrimStart("/"))

      if (-not (Test-Path -LiteralPath $localPath -PathType Leaf)) {
        $ctx.Response.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        continue
      }

      $ext = [System.IO.Path]::GetExtension($localPath).ToLowerInvariant()
      $contentType = switch ($ext) {
        ".html" { "text/html; charset=utf-8" }
        ".css"  { "text/css; charset=utf-8" }
        ".js"   { "application/javascript; charset=utf-8" }
        ".png"  { "image/png" }
        ".jpg"  { "image/jpeg" }
        ".jpeg" { "image/jpeg" }
        ".svg"  { "image/svg+xml" }
        default  { "application/octet-stream" }
      }

      $data = [System.IO.File]::ReadAllBytes($localPath)
      $ctx.Response.StatusCode = 200
      $ctx.Response.ContentType = $contentType
      $ctx.Response.ContentLength64 = $data.Length
      $ctx.Response.OutputStream.Write($data, 0, $data.Length)
    } finally {
      $ctx.Response.OutputStream.Close()
      $ctx.Response.Close()
    }
  }
} finally {
  if ($listener) {
    $listener.Stop()
    $listener.Close()
  }
}

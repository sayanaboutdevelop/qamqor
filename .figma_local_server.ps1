param(
  [int]$Port = 4173,
  [string]$Root = 'C:\Users\sayan\Documents\Project_Codex\test1'
)
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $requestLine = $reader.ReadLine()
    if (-not $requestLine) { $client.Close(); continue }
    while ($line = $reader.ReadLine()) { if ($line -eq '') { break } }

    $path = ($requestLine -split ' ')[1]
    if ([string]::IsNullOrWhiteSpace($path) -or $path -eq '/') { $path = '/index.html' }
    $path = $path.Split('?')[0].Split('#')[0]
    $path = $path.TrimStart('/')
    $file = Join-Path $Root $path

    if (Test-Path $file) {
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
      $ctype = switch ($ext) {
        '.html' { 'text/html; charset=utf-8' }
        '.css' { 'text/css; charset=utf-8' }
        '.js' { 'application/javascript; charset=utf-8' }
        default { 'application/octet-stream' }
      }
      $header = "HTTP/1.1 200 OK`r`nContent-Type: $ctype`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`n`r`n"
      $hbytes = [System.Text.Encoding]::ASCII.GetBytes($header)
      $stream.Write($hbytes, 0, $hbytes.Length)
      $stream.Write($bytes, 0, $bytes.Length)
    } else {
      $body = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
      $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      $hbytes = [System.Text.Encoding]::ASCII.GetBytes($header)
      $stream.Write($hbytes, 0, $hbytes.Length)
      $stream.Write($body, 0, $body.Length)
    }
    $stream.Flush()
  } finally {
    $client.Close()
  }
}

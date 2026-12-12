param([switch]$RequireComplete)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$artRoot = Join-Path $PSScriptRoot 'assets/bestiary-art'
$catalog = Get-Content (Join-Path $artRoot 'catalog.json') -Raw | ConvertFrom-Json
$selectionFile = Join-Path $artRoot 'selections.json'
$selections = if (Test-Path -LiteralPath $selectionFile) { Get-Content $selectionFile -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
$portraits = Join-Path $artRoot 'portraits'
[IO.Directory]::CreateDirectory($portraits) | Out-Null
$codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$encoderParams = [Drawing.Imaging.EncoderParameters]::new(1)
$encoderParams.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, [long]88)
$ready = @()
$missing = @()
foreach ($entry in $catalog) {
  $slug = $entry.id -replace '^bestiary-core-creature-', ''
  $original = if ($selections.ContainsKey($entry.id)) { $selections[$entry.id] } else { "originals/$slug-combat.png" }
  $source = Join-Path $artRoot $original
  if (!(Test-Path -LiteralPath $source)) { $missing += $entry.name; continue }
  $image = [Drawing.Image]::FromFile($source)
  $bitmap = [Drawing.Bitmap]::new(256, 256)
  $graphics = [Drawing.Graphics]::FromImage($bitmap)
  try {
    $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.DrawImage($image, 0, 0, 256, 256)
    $bitmap.Save((Join-Path $portraits "$slug.jpg"), $codec, $encoderParams)
  } finally { $graphics.Dispose(); $bitmap.Dispose(); $image.Dispose() }
  $ready += [pscustomobject]@{ id=$entry.id; name=$entry.name; file="portraits/$slug.jpg"; original=$original }
}
$manifestJson = ($ready | ConvertTo-Json -Depth 4).Replace("`r`n", "`n") + "`n"
[IO.File]::WriteAllText((Join-Path $artRoot 'manifest.json'), $manifestJson, [Text.UTF8Encoding]::new($false))
if ($ready.Count) {
  $columns = 4
  $cellWidth = 256
  $cellHeight = 282
  $rows = [int][Math]::Ceiling($ready.Count / $columns)
  $sheet = [Drawing.Bitmap]::new($columns * $cellWidth, $rows * $cellHeight)
  $g = [Drawing.Graphics]::FromImage($sheet)
  $font = [Drawing.Font]::new('Arial', 12)
  try {
    $g.Clear([Drawing.Color]::FromArgb(238, 225, 197))
    for ($i=0; $i -lt $ready.Count; $i++) {
      $x = ($i % $columns) * $cellWidth
      $y = [int][Math]::Floor($i / $columns) * $cellHeight
      $im = [Drawing.Image]::FromFile((Join-Path $artRoot $ready[$i].file))
      try { $g.DrawImage($im, $x, $y, 256, 256) } finally { $im.Dispose() }
      $g.DrawString($ready[$i].name, $font, [Drawing.Brushes]::Black, $x+4, $y+260)
    }
    $sheet.Save((Join-Path $artRoot 'contact-sheet.jpg'), $codec, $encoderParams)
    $pageHeight = 4 * $cellHeight
    for ($offset=0; $offset -lt $sheet.Height; $offset+=$pageHeight) {
      $height = [Math]::Min($pageHeight, $sheet.Height-$offset)
      $page = [Drawing.Bitmap]::new($sheet.Width, $height)
      $pg = [Drawing.Graphics]::FromImage($page)
      try {
        $rect = [Drawing.Rectangle]::new(0, 0, $sheet.Width, $height)
        $sourceRect = [Drawing.Rectangle]::new(0, $offset, $sheet.Width, $height)
        $pg.DrawImage($sheet, $rect, $sourceRect, [Drawing.GraphicsUnit]::Pixel)
        $number = 1 + [int]($offset / $pageHeight)
        $page.Save((Join-Path $artRoot ('contact-sheet-{0:D2}.jpg' -f $number)), $codec, $encoderParams)
      } finally { $pg.Dispose(); $page.Dispose() }
    }
  } finally { $g.Dispose(); $font.Dispose(); $sheet.Dispose() }
}
$encoderParams.Dispose()
Write-Output "$($ready.Count)/$($catalog.Count) combat portraits prepared at 256 x 256."
if ($RequireComplete -and $missing.Count) { throw "Missing artwork: $($missing -join ', ')" }

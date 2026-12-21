Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot 'public'
foreach ($size in @(180, 192, 512)) {
    $bitmap = [Drawing.Bitmap]::new($size, $size)
    $g = [Drawing.Graphics]::FromImage($bitmap)
    $g.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.Clear([Drawing.ColorTranslator]::FromHtml('#f8edcf'))
    $pen = [Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml('#bd8b30'), [single]($size * .012))
    $brush = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#79500f'))
    $font = [Drawing.Font]::new('Segoe Script', [single]($size * .48), [Drawing.FontStyle]::Bold, [Drawing.GraphicsUnit]::Pixel)
    $format = [Drawing.StringFormat]::new()
    $format.Alignment = [Drawing.StringAlignment]::Center
    $format.LineAlignment = [Drawing.StringAlignment]::Center
    try {
        $g.DrawEllipse($pen, [single]($size * .14), [single]($size * .14), [single]($size * .72), [single]($size * .72))
        $g.DrawString('S', $font, $brush, [Drawing.RectangleF]::new(0, 0, $size, $size), $format)
        $bitmap.Save((Join-Path $folder ("icon-" + $size + ".png")), [Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $format.Dispose(); $font.Dispose(); $brush.Dispose(); $pen.Dispose(); $g.Dispose(); $bitmap.Dispose()
    }
}

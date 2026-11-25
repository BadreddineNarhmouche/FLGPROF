param(
    [Parameter(Mandatory = $true)]
    [string]$Source,
    [Parameter(Mandatory = $true)]
    [string]$Output
)

Add-Type -AssemblyName System.Drawing

$sourceImage = [System.Drawing.Bitmap]::new($Source)
try {
    # L'emblème de filtration à gauche est plus lisible que le logo complet à 32 px.
    $sourceCrop = [System.Drawing.Rectangle]::new(0, 45, 470, 510)
    $favicon = [System.Drawing.Bitmap]::new(64, 64)
    try {
        $graphics = [System.Drawing.Graphics]::FromImage($favicon)
        try {
            $graphics.Clear([System.Drawing.Color]::White)
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
            $graphics.DrawImage($sourceImage, [System.Drawing.Rectangle]::new(2, 2, 60, 60), $sourceCrop, [System.Drawing.GraphicsUnit]::Pixel)
        }
        finally { $graphics.Dispose() }
        $favicon.Save($Output, [System.Drawing.Imaging.ImageFormat]::Icon)
    }
    finally { $favicon.Dispose() }
}
finally { $sourceImage.Dispose() }

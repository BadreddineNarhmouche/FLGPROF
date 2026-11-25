param(
    [Parameter(Mandatory = $true)]
    [string]$Source,
    [Parameter(Mandatory = $true)]
    [string]$Destination,
    [Parameter(Mandatory = $true)]
    [string]$Mapping
)

Add-Type -AssemblyName System.IO.Compression.FileSystem

function Get-OpenXmlText($cell, $sharedStrings) {
    if ($null -eq $cell) { return '' }
    $value = [string]$cell.v
    if ($cell.t -eq 's' -and $value -match '^\d+$') { return [string]$sharedStrings[[int]$value] }
    if ($cell.t -eq 'inlineStr') { return [string]$cell.is.InnerText }
    return [string]$value
}

$archive = [System.IO.Compression.ZipFile]::OpenRead($Source)
try {
    function Read-Entry([string]$entryName) {
        $entry = $archive.GetEntry($entryName)
        if ($null -eq $entry) { throw "Entrée OpenXML absente : $entryName" }
        $reader = [System.IO.StreamReader]::new($entry.Open())
        try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
    }

    [xml]$sharedXml = Read-Entry 'xl/sharedStrings.xml'
    $sharedStrings = @($sharedXml.sst.si | ForEach-Object { $_.InnerText })
    [xml]$sheetXml = Read-Entry 'xl/worksheets/sheet1.xml'

    $cells = @{}
    foreach ($row in $sheetXml.worksheet.sheetData.row) {
        foreach ($cell in $row.c) { $cells[$cell.r] = Get-OpenXmlText $cell $sharedStrings }
    }

    $references = @()
    foreach ($row in $sheetXml.worksheet.sheetData.row) {
        $rowNumber = [int]$row.r
        foreach ($definition in @(@{ colonne = 'B'; cote = 'gauche' }, @{ colonne = 'F'; cote = 'droite' })) {
            $reference = [string]$cells["$($definition.colonne)$rowNumber"]
            $labelSuivant = [string]$cells["$($definition.colonne)$($rowNumber + 1)"]
            $reference = $reference.Trim()
            $labelSuivant = $labelSuivant.Trim()
            if ($reference -and $labelSuivant -eq 'OEM') {
                $references += [pscustomobject]@{ reference = $reference; ligne = $rowNumber; cote = $definition.cote }
            }
        }
    }

    [xml]$drawingXml = Read-Entry 'xl/drawings/drawing1.xml'
    [xml]$relationshipsXml = Read-Entry 'xl/drawings/_rels/drawing1.xml.rels'
    $namespaces = [System.Xml.XmlNamespaceManager]::new($drawingXml.NameTable)
    $namespaces.AddNamespace('xdr', 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing')
    $namespaces.AddNamespace('a', 'http://schemas.openxmlformats.org/drawingml/2006/main')
    $mediaByRelationship = @{}
    foreach ($relationship in $relationshipsXml.Relationships.Relationship) {
        $mediaByRelationship[$relationship.Id] = "xl/media/$([IO.Path]::GetFileName($relationship.Target))"
    }

    New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    $mediaDone = @{}
    $imagesByReference = @{}
    $skipped = 0
    $anchors = $drawingXml.SelectNodes('//xdr:twoCellAnchor | //xdr:oneCellAnchor', $namespaces)
    $mediaOccurrences = @{}
    foreach ($anchor in $anchors) {
        $blip = $anchor.SelectSingleNode('.//a:blip', $namespaces)
        if ($null -eq $blip) { continue }
        $relationshipId = $blip.GetAttribute('embed', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
        if (-not $mediaByRelationship.ContainsKey($relationshipId)) { continue }
        $mediaPath = $mediaByRelationship[$relationshipId]
        if (-not $mediaOccurrences.ContainsKey($mediaPath)) { $mediaOccurrences[$mediaPath] = 0 }
        $mediaOccurrences[$mediaPath]++
    }
    $brandVisualsSkipped = 0
    foreach ($anchor in $anchors) {
        $from = $anchor.SelectSingleNode('xdr:from', $namespaces)
        $blip = $anchor.SelectSingleNode('.//a:blip', $namespaces)
        if ($null -eq $from -or $null -eq $blip) { continue }
        $relationshipId = $blip.GetAttribute('embed', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
        if (-not $mediaByRelationship.ContainsKey($relationshipId)) { continue }
        $mediaPath = $mediaByRelationship[$relationshipId]
        $extension = [IO.Path]::GetExtension($mediaPath).ToLowerInvariant()
        if ($extension -notin @('.png', '.jpg', '.jpeg')) { $skipped++; continue }
        if ($mediaOccurrences[$mediaPath] -gt 10) { $brandVisualsSkipped++; continue }
        $imageLine = [int]$from.row + 1
        $imageColumn = [int]$from.col + 1
        $side = if ($imageColumn -le 4) { 'gauche' } else { 'droite' }
        $match = $references | Where-Object { $_.cote -eq $side } | Sort-Object { [math]::Abs($_.ligne - $imageLine) } | Select-Object -First 1
        if ($null -eq $match -or [math]::Abs($match.ligne - $imageLine) -gt 8) { continue }
        $imageKey = "$($match.reference)|$mediaPath"
        if ($mediaDone.ContainsKey($imageKey)) { continue }
        $mediaDone[$imageKey] = $true
        $safeReference = ($match.reference -replace '[^a-zA-Z0-9_-]', '-') -replace '-+', '-'
        if (-not $imagesByReference.ContainsKey($match.reference)) { $imagesByReference[$match.reference] = [System.Collections.Generic.List[string]]::new() }
        $index = $imagesByReference[$match.reference].Count + 1
        $fileName = "$safeReference-$index$extension"
        $target = Join-Path $Destination $fileName
        $entry = $archive.GetEntry($mediaPath)
        if ($null -eq $entry) { continue }
        $input = $entry.Open()
        $output = [IO.File]::Open($target, [IO.FileMode]::Create, [IO.FileAccess]::Write)
        try { $input.CopyTo($output) } finally { $output.Dispose(); $input.Dispose() }
        $imagesByReference[$match.reference].Add("/images/catalogue/$fileName")
    }

    $mappingRows = foreach ($reference in $imagesByReference.Keys | Sort-Object) {
        [pscustomobject]@{ referenceCasak = $reference; images = @($imagesByReference[$reference]) }
    }
    $mappingRows | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath $Mapping -Encoding UTF8
    "Références détectées : $($references.Count)"
    "Images extraites : $($mediaDone.Count)"
    "Références avec image : $($imagesByReference.Count)"
    "Formats non web ignorés : $skipped"
    "Visuels récurrents ignorés : $brandVisualsSkipped"
    "Mapping généré : $Mapping"
}
finally {
    $archive.Dispose()
}

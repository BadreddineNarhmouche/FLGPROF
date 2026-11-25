param(
    [Parameter(Mandatory = $true)]
    [string]$Source,
    [string]$Output,
    [string]$JsonOutput,
    [string]$ImagesMapping
)

Add-Type -AssemblyName System.IO.Compression.FileSystem

$archive = [System.IO.Compression.ZipFile]::OpenRead($Source)
try {
    $imagesByReference = @{}
    if ($ImagesMapping -and (Test-Path -LiteralPath $ImagesMapping)) {
        $imageRows = Get-Content -Raw -LiteralPath $ImagesMapping | ConvertFrom-Json
        foreach ($imageRow in @($imageRows)) {
            $imagesByReference[[string]$imageRow.referenceCasak] = [string[]]@($imageRow.images)
        }
    }
    function Read-OpenXmlEntry([string]$entryName) {
        $entry = $archive.GetEntry($entryName)
        if ($null -eq $entry) { throw "Entrée OpenXML absente : $entryName" }
        $reader = [System.IO.StreamReader]::new($entry.Open())
        try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
    }

    [xml]$sharedXml = Read-OpenXmlEntry 'xl/sharedStrings.xml'
    $sharedNamespaces = [System.Xml.XmlNamespaceManager]::new($sharedXml.NameTable)
    $sharedNamespaces.AddNamespace('x', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main')
    $strings = @($sharedXml.SelectNodes('//x:si', $sharedNamespaces) | ForEach-Object { $_.InnerText.Trim() })

    [xml]$sheetXml = Read-OpenXmlEntry 'xl/worksheets/sheet1.xml'
    $namespaces = [System.Xml.XmlNamespaceManager]::new($sheetXml.NameTable)
    $namespaces.AddNamespace('x', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main')

    $cells = @{}
    foreach ($cell in $sheetXml.SelectNodes('//x:sheetData/x:row/x:c', $namespaces)) {
        $valueNode = $cell.SelectSingleNode('x:v', $namespaces)
        if ($null -eq $valueNode) { continue }
        $value = $valueNode.InnerText
        if ($cell.t -eq 's' -and $value -match '^\d+$') { $value = $strings[[int]$value] }
        $cells[$cell.r] = $value.Trim()
    }

    $products = [System.Collections.Generic.List[object]]::new()
    foreach ($column in 'B', 'F') {
        $referenceCells = $cells.Keys | Where-Object {
            $_ -match "^$column(\d+)$" -and $cells[$_] -and $cells["$column$([int]$Matches[1] + 1)"] -eq 'OEM'
        } | Sort-Object { [int]($_ -replace "^$column", '') }

        foreach ($referenceCell in $referenceCells) {
            $startRow = [int]($referenceCell -replace "^$column", '')
            $nextReference = $referenceCells | Where-Object { [int]($_ -replace "^$column", '') -gt $startRow } | Select-Object -First 1
            $endRow = if ($nextReference) { [int]($nextReference -replace "^$column", '') - 1 } else { 3035 }
            $equivalences = [System.Collections.Generic.List[object]]::new()
            $applications = [System.Collections.Generic.List[string]]::new()
            $inApplication = $false
            for ($row = $startRow + 1; $row -le $endRow; $row += 1) {
                $label = $cells["$column$row"]
                $valueColumn = if ($column -eq 'B') { 'C' } else { 'G' }
                $value = $cells["$valueColumn$row"]
                if ($label -eq 'APPLICATION') { $inApplication = $true; continue }
                if (-not $inApplication -and $label -and $value -and $value -ne '-') {
                    # OEM est conservé comme une équivalence à part entière.
                    $equivalences.Add([pscustomobject]@{ marque = $label; reference = $value })
                }
                if ($inApplication -and $label) { $applications.Add($label) }
            }
            $knecht = $equivalences | Where-Object { $_.marque -eq 'KNECHT' } | Select-Object -First 1
            $family = switch -Regex ([string]$knecht.reference) {
                '(LX|ELP)' { 'air'; break }
                '(OX|OC)' { 'huile'; break }
                '(KX|KC|KL)' { 'gasoil'; break }
                '(LA|LAK)' { 'habitacle'; break }
                default { 'a_confirmer' }
            }
            $products.Add([pscustomobject]@{
                reference = $cells[$referenceCell]
                famille_estimee = $family
                equivalences = $equivalences
                applications = $applications -join ' '
                ligne_source = $startRow
            })
        }
    }

    $manualFamilies = @{
        'FA 934' = 'air'; '8-97096777-0' = 'huile'; '8-94430983-0' = 'huile';
        'MD135737' = 'huile'; '15200W010P' = 'huile'; 'ME014838' = 'huile';
        '16405-02N010' = 'gasoil'; 'ME034611' = 'gasoil'; 'ME036478' = 'gasoil';
        'ME035393' = 'gasoil'; 'ME 17242' = 'air'; '8-94156052-0' = 'air';
        'ME 073160' = 'air'; 'MB120389' = 'air'; '28113-4F000' = 'air';
        '28113-5H000' = 'air'; 'OK6B23603H' = 'air'; '28130-59000' = 'air';
        '28113-G6000' = 'air'; '23190-09100' = 'air'; '17801-31180' = 'air';
        '110912002' = 'air'; '17801-OL040' = 'air'; '17801-30040' = 'air';
        '17801-74020' = 'air'; '23390-0L050' = 'gasoil'; '23390-OL010' = 'gasoil';
        'ME306305' = 'gasoil'; '8-97288947-0' = 'gasoil'; 'CF 052' = 'habitacle'; 'CF 061' = 'habitacle';
        'CF 057' = 'habitacle'; 'CF 019' = 'habitacle'
    }
    $unique = @($products | Where-Object { $null -ne $_ } | Group-Object reference | ForEach-Object {
        $classified = $_.Group | Where-Object { $_.famille_estimee -ne 'a_confirmer' } | Select-Object -First 1
        if ($classified) { $classified } else { $_.Group | Select-Object -First 1 }
    })
    foreach ($product in $unique) {
        if ($product.famille_estimee -eq 'a_confirmer' -and $manualFamilies.ContainsKey($product.reference)) {
            $product.famille_estimee = $manualFamilies[$product.reference]
        }
    }
    "Produits détectés : $($unique.Count)"
    $familles = @{}
    foreach ($product in $unique) {
        $familyKey = [string]$product.famille_estimee
        if ([string]::IsNullOrWhiteSpace($familyKey)) { $familyKey = 'a_confirmer' }
        if ($familles.ContainsKey($familyKey)) { $familles[$familyKey] += 1 } else { $familles[$familyKey] = 1 }
    }
    $familles.GetEnumerator() | Sort-Object Name | ForEach-Object { "{0}: {1}" -f $_.Key, $_.Value }
    $unique | Where-Object famille_estimee -eq 'a_confirmer' | Select-Object -First 20 reference, ligne_source
    "`nContexte des références à confirmer :"
    foreach ($candidate in ($unique | Where-Object famille_estimee -eq 'a_confirmer')) {
        $nearby = $unique | Where-Object {
            $_.famille_estimee -ne 'a_confirmer' -and [math]::Abs($_.ligne_source - $candidate.ligne_source) -le 22
        } | Sort-Object { [math]::Abs($_.ligne_source - $candidate.ligne_source) } | Select-Object -First 2
        $context = ($nearby | ForEach-Object { "$($_.reference)=$($_.famille_estimee)" }) -join ', '
        "{0} (ligne {1}) -> {2}" -f $candidate.reference, $candidate.ligne_source, $context
    }

    if ($Output) {
        $exports = foreach ($product in $unique) {
            $familyLabel = switch ($product.famille_estimee) {
                'air' { 'air' }; 'huile' { 'huile' }; 'gasoil' { 'gasoil' }; 'habitacle' { 'habitacle' }; default { 'a_confirmer' }
            }
            $oem = @($product.equivalences | Where-Object { $_.marque -eq 'OEM' } | ForEach-Object { $_.reference }) -join ' | '
            $productImages = if ($imagesByReference.ContainsKey($product.reference)) { $imagesByReference[$product.reference] } else { [string[]]@() }
            [pscustomobject]@{
                reference_casak = $product.reference
                famille_code = $familyLabel
                designation = "Filtre $familyLabel FLG"
                dimensions = ''
                description = "Référence FLG $($product.reference), compatible selon les applications documentées."
                caracteristiques_json = '{}'
                images_json = if ($productImages.Count) { ConvertTo-Json -InputObject $productImages -Compress } else { '[]' }
                segment = 'auto'
                actif = 'true'
                references_oem = $oem
                equivalences_json = ($product.equivalences | ConvertTo-Json -Compress)
                applications = $product.applications
                ligne_source_excel = $product.ligne_source
            }
        }
        $exports | Sort-Object famille_code, reference_casak | Export-Csv -LiteralPath $Output -NoTypeInformation -Encoding UTF8
        "CSV généré : $Output ($($exports.Count) références)"
        if ($JsonOutput) {
            $catalogueJsonLines = @($exports | Sort-Object famille_code, reference_casak | ForEach-Object {
                $oemReferences = [string[]]@($_.references_oem -split ' \\| ' | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
                $equivalencesJson = $_.equivalences_json.Trim()
                if (-not $equivalencesJson.StartsWith('[')) { $equivalencesJson = "[$equivalencesJson]" }
                $imagesJson = $_.images_json.Trim()
                if (-not $imagesJson.StartsWith('[')) { $imagesJson = "[$imagesJson]" }
                $jsonFields = @(
                    ($_.reference_casak | ConvertTo-Json -Compress),
                    ($_.famille_code | ConvertTo-Json -Compress),
                    ($_.designation | ConvertTo-Json -Compress),
                    (ConvertTo-Json -InputObject $oemReferences -Compress),
                    $equivalencesJson,
                    ($_.applications | ConvertTo-Json -Compress)
                )
                '{{"referenceCasak":{0},"famille":{1},"designation":{2},"oem":{3},"equivalences":{4},"applications":{5},"images":{6}}}' -f ($jsonFields + $imagesJson)
            })
            "[$($catalogueJsonLines -join ',')]" | Set-Content -LiteralPath $JsonOutput -Encoding UTF8
            "JSON généré : $JsonOutput ($($catalogueJsonLines.Count) références)"
        }
    }
}
finally {
    $archive.Dispose()
}

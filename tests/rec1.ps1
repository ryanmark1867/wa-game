param($d,$tag)
Add-Type -AssemblyName System.Speech
$lines=Get-Content "$d/lines.txt"
$e=New-Object System.Speech.Recognition.SpeechRecognitionEngine
$c=New-Object System.Speech.Recognition.Choices; $lines|%{$c.Add($_)}
$g=New-Object System.Speech.Recognition.GrammarBuilder; $g.Culture=$e.RecognizerInfo.Culture; $g.Append($c)
$e.LoadGrammar((New-Object System.Speech.Recognition.Grammar $g))
$ok=0;$st=0;$sa=0
for($i=0;$i -lt $lines.Count;$i++){ $e.SetInputToWaveFile((Resolve-Path "$d/$i.wav").Path); $r=$null; try{$r=$e.Recognize()}catch{}; if($r -and $r.Text -eq $lines[$i]){$ok++; if($i%2){$sa++}else{$st++}} }
"$tag => $ok/40 (star $st, sal $sa)"

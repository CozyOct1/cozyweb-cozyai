param([string]$At = "21:30")

$dir = $PSScriptRoot
$pipeline = Split-Path -Parent $dir

$action = New-ScheduledTaskAction `
  -Execute (Join-Path $dir "run-local.cmd") `
  -WorkingDirectory $pipeline
$trigger = New-ScheduledTaskTrigger -Daily -At $At
$settings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -ExecutionTimeLimit (New-TimeSpan -Hours 3)

Register-ScheduledTask `
  -TaskName "CozyAi Price Collector" `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description "Refresh Google Play prices for CozyAi and upload the result to the server" `
  -Force | Out-Null

Get-ScheduledTask -TaskName "CozyAi Price Collector" | Select-Object TaskName, State

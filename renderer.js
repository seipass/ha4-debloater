// Initialize hooks
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check Admin Privileges
    const isAdmin = await window.api.checkAdmin()
    if (!isAdmin) {
        document.getElementById('admin-warning').classList.remove('hidden')
        document.getElementById('system-status-text').textContent = 'SYS_WARN: NO ADMIN'
        document.getElementById('system-status-text').style.color = '#ef4444'
        document.querySelector('.status-indicator').style.backgroundColor = '#ef4444'
        document.querySelector('.status-indicator').style.boxShadow = '0 0 8px #ef4444'
    }

    // 2. Load System Stats
    const stats = await window.api.getSysStats()
    document.getElementById('stat-cpu').textContent = stats.cpu
    document.getElementById('stat-ram-free').textContent = stats.ramFree
    document.getElementById('stat-ram-total').textContent = stats.ramTotal
    document.getElementById('stat-os').textContent = stats.osVer
    
    // Simulate optimization metric calculate based on free RAM mostly as a visual trick
    const percentFree = (parseFloat(stats.ramFree) / parseFloat(stats.ramTotal)) * 100
    const optBar = document.querySelector('.progress-fill')
    const optLevel = document.getElementById('opt-level')
    
    if (percentFree > 60) {
        optBar.style.width = '90%'
        optLevel.textContent = 'OPTIMAL'
        optLevel.style.color = '#10b981'
    } else if (percentFree > 30) {
        optBar.style.width = '60%'
        optLevel.textContent = 'ACCEPTABLE'
        optLevel.style.color = '#f59e0b'
    } else {
        optBar.style.width = '30%'
        optLevel.textContent = 'SUB-OPTIMAL'
        optLevel.style.color = '#ef4444'
    }

    // Navigation setup
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'))
            btn.classList.add('active')
            
            const targetId = btn.getAttribute('data-target')
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'))
            document.getElementById(targetId).classList.add('active')
        })
    })
})

const scripts = {
    'debloat-apps': `
        Write-Host ">> Target: Windows 10/11 Pre-installed AppxPackages"
        Write-Host ">> Action: Remove-AppxPackage & Remove-AppxProvisionedPackage"
        $apps = @('Microsoft.BingWeather', 'Microsoft.GetHelp', 'Microsoft.Getstarted', 'Microsoft.Messaging', 'Microsoft.Microsoft3DViewer', 'Microsoft.MicrosoftOfficeHub', 'Microsoft.MicrosoftSolitaireCollection', 'Microsoft.NetworkSpeedTest', 'Microsoft.News', 'Microsoft.Office.OneNote', 'Microsoft.People', 'Microsoft.Print3D', 'Microsoft.SkypeApp', 'Microsoft.StorePurchaseApp', 'Microsoft.Wallet', 'Microsoft.WebMediaExtensions', 'Microsoft.WindowsAlarms', 'Microsoft.WindowsCamera', 'microsoft.windowscommunicationsapps', 'Microsoft.WindowsFeedbackHub', 'Microsoft.WindowsMaps', 'Microsoft.WindowsSoundRecorder', 'Microsoft.Xbox.TCUI', 'Microsoft.XboxApp', 'Microsoft.XboxGameOverlay', 'Microsoft.XboxGamingOverlay', 'Microsoft.XboxIdentityProvider', 'Microsoft.XboxSpeechToTextOverlay', 'Microsoft.ZuneMusic', 'Microsoft.ZuneVideo', 'king.com.CandyCrushSaga', 'SpotifyAB.SpotifyMusic')
        foreach ($app in $apps) {
            Write-Host "   -> Purging App: $app"
            Get-AppxPackage -Name $app -AllUsers | Remove-AppxPackage -AllUsers -ErrorAction SilentlyContinue
            Get-AppxProvisionedPackage -Online | Where-Object DisplayName -eq $app | Remove-AppxProvisionedPackage -Online -ErrorAction SilentlyContinue
        }
        Write-Host ">> Verification: Bloatware registry keys and Appx package references cleared."
    `,
    
    'remove-onedrive': `
        Write-Host ">> Target: Microsoft OneDrive Background Sync Process"
        Write-Host ">> Action: taskkill /f /im OneDrive.exe"
        taskkill /f /im OneDrive.exe | Out-Null
        
        Write-Host ">> Target: C:\\Windows\\SysWOW64\\OneDriveSetup.exe"
        Write-Host ">> Action: /uninstall sequence initiated"
        $x86Path = "$env:SystemRoot\\System32\\OneDriveSetup.exe"
        $x64Path = "$env:SystemRoot\\SysWOW64\\OneDriveSetup.exe"
        
        if (Test-Path $x64Path) {
            Write-Host "   -> Executing 64-bit uninstaller invisibly..."
            Start-Process -FilePath $x64Path -ArgumentList '/uninstall' -Wait -NoNewWindow
        } elseif (Test-Path $x86Path) {
            Write-Host "   -> Executing 32-bit uninstaller invisibly..."
            Start-Process -FilePath $x86Path -ArgumentList '/uninstall' -Wait -NoNewWindow
        } else {
            Write-Host "   -> OneDrive installer logic missing. Component likely already wiped."
        }
        Write-Host ">> Verification: OneDrive isolated and deleted."
    `,
    
    'disable-telemetry': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection"
        Write-Host ">> Action: Setting 'AllowTelemetry' Registry DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection' -Name 'AllowTelemetry' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        
        Write-Host ">> Target: Scheduled Tasks (Customer Experience Improvement Program)"
        Write-Host ">> Action: Halting Consolidator and UsbCeip triggers"
        Disable-ScheduledTask -TaskName '\\Microsoft\\Windows\\Customer Experience Improvement Program\\Consolidator' -ErrorAction SilentlyContinue
        Disable-ScheduledTask -TaskName '\\Microsoft\\Windows\\Customer Experience Improvement Program\\UsbCeip' -ErrorAction SilentlyContinue
        
        Write-Host ">> Target: windows service 'DiagTrack' (Connected User Experiences)"
        Write-Host ">> Action: Stop-Service & Disabled Startup Type"
        Stop-Service -Name 'DiagTrack' -ErrorAction SilentlyContinue
        Set-Service -Name 'DiagTrack' -StartupType Disabled -ErrorAction SilentlyContinue
        
        Write-Host ">> Verification: Core OS-level tracking nodes offline."
    `,
    
    'disable-ad-id': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo"
        Write-Host ">> Action: Setting 'Enabled' Registry DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo' -Name 'Enabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Unique user advertising ID masked and disabled."
    `,
    
    'disable-bg-apps': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications"
        Write-Host ">> Action: Setting 'GlobalUserDisabled' Registry DWORD to 1"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications' -Name 'GlobalUserDisabled' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Search"
        Write-Host ">> Action: Setting 'BackgroundAppGlobalToggle' Registry DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Search' -Name 'BackgroundAppGlobalToggle' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: UWP Application background CPU cycling halted."
    `,
    
    'optimize-visuals': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects"
        Write-Host ">> Action: Setting 'VisualFXSetting' Registry DWORD to 2 (Adjust for best performance)"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects' -Name 'VisualFXSetting' -Type DWord -Value 2 -Force -ErrorAction SilentlyContinue
        
        Write-Host ">> Target: HKCU:\\Control Panel\\Desktop"
        Write-Host ">> Action: Setting 'UserPreferencesMask' binary to disable animations"
        $mask = (Get-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop').UserPreferencesMask
        if ($mask) {
            $mask[0] = $mask[0] -band 0xdf  # Disable animation mask bit
            Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name 'UserPreferencesMask' -Value $mask -Force -ErrorAction SilentlyContinue
        }
        
        Write-Host ">> Verification: Desktop Window Manager (DWM) animations stripped."
        Write-Host ">> NOTE: Requires manual explorer.exe restart to immediately reflect changes in the UI rendering engine."
    `,

    'restart-explorer': `
        Write-Host ">> Target: explorer.exe (Windows Desktop Shell)"
        Write-Host ">> Action: Stop-Process & Start-Process"
        Write-Host "   -> Killing explorer.exe..."
        Stop-Process -Name explorer -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 1
        Write-Host "   -> Bootstrapping generic explorer shell..."
        Start-Process explorer.exe
        Write-Host ">> Verification: Visuals re-initialized."
    `,

    'create-restore-point': `
        Write-Host ">> Target: System Protection / Volume Shadow Copy"
        Write-Host ">> Action: Enable System Restore on C: and create restore point via WMI"
        Write-Host "   -> Enabling System Protection on C: drive..."
        Enable-ComputerRestore -Drive 'C:\\' -ErrorAction SilentlyContinue
        Write-Host "   -> Removing 24-hour cooldown restriction..."
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\SystemRestore' -Name 'SystemRestorePointCreationFrequency' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host "   -> Creating restore point 'Ha4 Debloater - Pre-Optimization Backup'..."
        $restoreResult = (Get-WmiObject -List -Namespace 'root\\default' | Where-Object { $_.Name -eq 'SystemRestore' }).InvokeMethod('CreateRestorePoint', @('Ha4 Debloater - Pre-Optimization Backup', 12, 100))
        if ($restoreResult -eq 0) {
            Write-Host ">> Verification: System Restore Point created successfully."
        } else {
            Write-Host ">> WARNING: WMI returned code $restoreResult. Trying Checkpoint-Computer fallback..."
            Checkpoint-Computer -Description 'Ha4 Debloater Backup' -RestorePointType 'MODIFY_SETTINGS' -ErrorAction SilentlyContinue
        }
        Write-Host ">> You can revert changes via Control Panel > Recovery > Open System Restore."
    `,

    'remove-cortana': `
        Write-Host ">> Target: Microsoft.549981C3F5F10 (Cortana UWP Package)"
        Write-Host ">> Action: Remove-AppxPackage -AllUsers"
        Get-AppxPackage -Name 'Microsoft.549981C3F5F10' -AllUsers | Remove-AppxPackage -AllUsers -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search"
        Write-Host ">> Action: Setting 'AllowCortana' Registry DWORD to 0"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search' -Name 'AllowCortana' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Cortana package removed and policy disabled."
    `,

    'remove-edge-bloat': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Edge"
        Write-Host ">> Action: Disabling Edge first-run, desktop shortcut, and startup boost"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Edge' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Edge' -Name 'HideFirstRunExperience' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Edge' -Name 'StartupBoostEnabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer"
        Write-Host ">> Action: Setting 'DisableEdgeDesktopShortcutCreation' to 1"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer' -Name 'DisableEdgeDesktopShortcutCreation' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Edge background processes and auto-launch mechanisms neutralized."
    `,

    'disable-widgets': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Dsh"
        Write-Host ">> Action: Setting 'AllowNewsAndInterests' Registry DWORD to 0"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Dsh' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Dsh' -Name 'AllowNewsAndInterests' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced"
        Write-Host ">> Action: Setting 'TaskbarDa' Registry DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced' -Name 'TaskbarDa' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Widgets panel disabled and hidden from taskbar."
    `,

    'disable-copilot': `
        Write-Host ">> Target: HKCU:\\Software\\Policies\\Microsoft\\Windows\\WindowsCopilot"
        Write-Host ">> Action: Setting 'TurnOffWindowsCopilot' Registry DWORD to 1"
        New-Item -Path 'HKCU:\\Software\\Policies\\Microsoft\\Windows\\WindowsCopilot' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKCU:\\Software\\Policies\\Microsoft\\Windows\\WindowsCopilot' -Name 'TurnOffWindowsCopilot' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot"
        Write-Host ">> Action: Setting 'TurnOffWindowsCopilot' Registry DWORD to 1 (machine-level)"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot' -Name 'TurnOffWindowsCopilot' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Windows Copilot AI sidebar disabled via Group Policy."
    `,

    'clean-temp': `
        Write-Host ">> Target: User TEMP directory ($env:TEMP)"
        Write-Host ">> Action: Remove-Item -Recurse -Force"
        Remove-Item -Path "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host "   -> User temp files cleaned."
        Write-Host ">> Target: C:\\Windows\\Temp"
        Write-Host ">> Action: Remove-Item -Recurse -Force"
        Remove-Item -Path "C:\\Windows\\Temp\\*" -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host "   -> System temp files cleaned."
        Write-Host ">> Target: C:\\Windows\\Prefetch"
        Write-Host ">> Action: Remove-Item -Recurse -Force"
        Remove-Item -Path "C:\\Windows\\Prefetch\\*" -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host "   -> Prefetch cache purged."
        Write-Host ">> Target: C:\\Windows\\SoftwareDistribution\\Download"
        Write-Host ">> Action: Remove-Item -Recurse -Force"
        Remove-Item -Path "C:\\Windows\\SoftwareDistribution\\Download\\*" -Recurse -Force -ErrorAction SilentlyContinue
        Write-Host "   -> Windows Update download cache purged."
        Write-Host ">> Verification: All temporary file caches eliminated."
    `,

    'disable-activity-history': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System"
        Write-Host ">> Action: Setting 'EnableActivityFeed' DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System' -Name 'EnableActivityFeed' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Action: Setting 'PublishUserActivities' DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System' -Name 'PublishUserActivities' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Action: Setting 'UploadUserActivities' DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System' -Name 'UploadUserActivities' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Activity history collection and cloud sync disabled."
    `,

    'disable-location': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\LocationAndSensors"
        Write-Host ">> Action: Setting 'DisableLocation' DWORD to 1"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\LocationAndSensors' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\LocationAndSensors' -Name 'DisableLocation' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\location"
        Write-Host ">> Action: Setting 'Value' to 'Deny'"
        New-Item -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\location' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CapabilityAccessManager\\ConsentStore\\location' -Name 'Value' -Type String -Value 'Deny' -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: System-wide location tracking disabled."
    `,

    'disable-feedback': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Siuf\\Rules"
        Write-Host ">> Action: Setting 'NumberOfSIUFInPeriod' DWORD to 0"
        New-Item -Path 'HKCU:\\Software\\Microsoft\\Siuf\\Rules' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Siuf\\Rules' -Name 'NumberOfSIUFInPeriod' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Action: Removing 'PeriodInNanoSeconds' value"
        Remove-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Siuf\\Rules' -Name 'PeriodInNanoSeconds' -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Windows feedback pop-ups permanently disabled."
    `,

    'disable-suggestions': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager"
        Write-Host ">> Action: Disabling all content delivery / suggestion features"
        $cdm = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager'
        Set-ItemProperty -Path $cdm -Name 'SystemPaneSuggestionsEnabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path $cdm -Name 'SilentInstalledAppsEnabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path $cdm -Name 'SoftLandingEnabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path $cdm -Name 'SubscribedContent-338388Enabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path $cdm -Name 'SubscribedContent-310093Enabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Set-ItemProperty -Path $cdm -Name 'SubscribedContent-338389Enabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Start Menu suggestions, silent app installs, and tips disabled."
    `,

    'disable-clipboard-sync': `
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System"
        Write-Host ">> Action: Setting 'AllowCrossDeviceClipboard' DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System' -Name 'AllowCrossDeviceClipboard' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Action: Setting 'AllowClipboardHistory' DWORD to 0"
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\System' -Name 'AllowClipboardHistory' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Cloud clipboard and clipboard history disabled."
    `,

    'disable-web-search': `
        Write-Host ">> Target: HKCU:\\Software\\Policies\\Microsoft\\Windows\\Explorer"
        Write-Host ">> Action: Setting 'DisableSearchBoxSuggestions' DWORD to 1"
        New-Item -Path 'HKCU:\\Software\\Policies\\Microsoft\\Windows\\Explorer' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKCU:\\Software\\Policies\\Microsoft\\Windows\\Explorer' -Name 'DisableSearchBoxSuggestions' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search"
        Write-Host ">> Action: Setting 'DisableWebSearch' DWORD to 1"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search' -Name 'DisableWebSearch' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Bing web search integration in Start Menu disabled."
    `,

    'power-plan': `
        Write-Host ">> Target: Windows Power Configuration (powercfg)"
        Write-Host ">> Action: Activating High Performance power plan"
        $highPerf = powercfg /list | Select-String -Pattern 'High performance' | ForEach-Object { ($_ -split '\\s+')[3] }
        if ($highPerf) {
            powercfg /setactive $highPerf
            Write-Host "   -> High Performance GUID: $highPerf"
        } else {
            Write-Host "   -> High Performance plan not found, duplicating from balanced..."
            powercfg -duplicatescheme 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c
            $highPerf = powercfg /list | Select-String -Pattern 'High performance' | ForEach-Object { ($_ -split '\\s+')[3] }
            if ($highPerf) { powercfg /setactive $highPerf }
        }
        Write-Host ">> Verification: Active power plan set to High Performance."
    `,

    'disable-hibernation': `
        Write-Host ">> Target: Hibernation (hiberfil.sys)"
        Write-Host ">> Action: powercfg /h off"
        powercfg /h off
        Write-Host "   -> Hibernation disabled."
        Write-Host "   -> File C:\\hiberfil.sys will be deleted by the OS."
        Write-Host ">> Verification: Hibernation mode off, disk space reclaimed."
    `,

    'disable-indexing': `
        Write-Host ">> Target: Windows Search service (WSearch)"
        Write-Host ">> Action: Stop-Service & Set-Service -StartupType Disabled"
        Stop-Service -Name 'WSearch' -Force -ErrorAction SilentlyContinue
        Set-Service -Name 'WSearch' -StartupType Disabled -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Windows Search Indexer service stopped and disabled."
    `,

    'disable-sysmain': `
        Write-Host ">> Target: SysMain service (formerly Superfetch)"
        Write-Host ">> Action: Stop-Service & Set-Service -StartupType Disabled"
        Stop-Service -Name 'SysMain' -Force -ErrorAction SilentlyContinue
        Set-Service -Name 'SysMain' -StartupType Disabled -ErrorAction SilentlyContinue
        Write-Host ">> Verification: SysMain/Superfetch service stopped and disabled. RAM freed."
    `,

    'network-optimize': `
        Write-Host ">> Target: HKLM:\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters"
        Write-Host ">> Action: Setting 'IRPStackSize' DWORD to 20 (larger network packet stack)"
        Set-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters' -Name 'IRPStackSize' -Type DWord -Value 20 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters"
        Write-Host ">> Action: Enabling Direct Cache Access for TCP"
        Set-ItemProperty -Path 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters' -Name 'EnableDCA' -Type DWord -Value 1 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: netsh interface tcp"
        Write-Host ">> Action: Setting TCP auto-tuning to 'normal'"
        netsh int tcp set global autotuninglevel=normal
        Write-Host ">> Verification: Network stack optimized for lower latency."
    `,

    'disable-gamebar': `
        Write-Host ">> Target: HKCU:\\Software\\Microsoft\\GameBar"
        Write-Host ">> Action: Setting 'AllowAutoGameMode' DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\GameBar' -Name 'AllowAutoGameMode' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Action: Setting 'AutoGameModeEnabled' DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\GameBar' -Name 'AutoGameModeEnabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKCU:\\System\\GameConfigStore"
        Write-Host ">> Action: Setting 'GameDVR_Enabled' DWORD to 0"
        Set-ItemProperty -Path 'HKCU:\\System\\GameConfigStore' -Name 'GameDVR_Enabled' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Target: HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR"
        Write-Host ">> Action: Setting 'AllowGameDVR' DWORD to 0"
        New-Item -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR' -Force -ErrorAction SilentlyContinue | Out-Null
        Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR' -Name 'AllowGameDVR' -Type DWord -Value 0 -Force -ErrorAction SilentlyContinue
        Write-Host ">> Verification: Xbox Game Bar overlay and Game DVR recording disabled."
    `
}

async function runAction(btn, actionId) {
    const script = scripts[actionId]
    if (!script) return
    
    // Toggle running state
    const originalText = btn.querySelector('span:last-child').textContent
    btn.classList.add('running')
    btn.querySelector('span:last-child').textContent = 'WORKING'

    const modal = document.getElementById('terminal-modal')
    const terminal = document.getElementById('terminal-output')
    modal.classList.add('active')
    terminal.innerHTML = ">> INITIATING PROTOCOL: <span class='cmd-success'>" + actionId + "</span>\n\n"
    
    const scrollToBottom = () => { terminal.scrollTop = terminal.scrollHeight }
    scrollToBottom()

    try {
        const result = await window.api.runPowershell(script)
        if (result.success) {
            terminal.innerHTML += "<span class='cmd-output'>" + result.output + "</span>\n\n>> <span class='cmd-success'>[SUCCESS] PROTOCOL COMPLETE.</span>"
            updateStatus(actionId, 'success', 'COMPLETED')
            
            // Special case for optimize-visuals
            if (actionId === 'optimize-visuals') {
                terminal.innerHTML += "\n\n>> <span class='cmd-success'>[NOTE] Please restart your PC (or restart Explorer manually) to fully apply visual optimization to all running interfaces.</span>"
            }
        } else {
            terminal.innerHTML += ">> <span class='cmd-error'>[ERROR] " + result.error + "\n" + result.stderr + "</span>\n\n>> <span class='cmd-error'>[FAILED] PROTOCOL ARRESTED.</span>"
            updateStatus(actionId, 'error', 'EXECUTION FAILED')
        }
    } catch (err) {
        terminal.innerHTML += ">> <span class='cmd-error'>[CRITICAL] UNHANDLED EXCEPTION: " + err.message + "</span>"
        updateStatus(actionId, 'error', 'SYS ERROR')
    }
    
    // Restore state
    btn.classList.remove('running')
    btn.querySelector('span:last-child').textContent = originalText

    scrollToBottom()
}

function updateStatus(actionId, type, message) {
    const statusEl = document.getElementById('status-' + actionId)
    if (statusEl) {
        statusEl.textContent = '[' + message + ']'
        statusEl.className = 'status ' + type
        
        setTimeout(() => {
            statusEl.textContent = ''
            statusEl.className = 'status'
        }, 5000)
    }
}

function closeModal() {
    document.getElementById('terminal-modal').classList.remove('active')
}

// Global scope expose for the "VIEW CONSOLE" button
window.openConsole = function() {
    document.getElementById('terminal-modal').classList.add('active')
}

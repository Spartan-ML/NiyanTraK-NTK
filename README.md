# NiyanTraK (NTK) (Only Ryzen CPU support for now)

> [!WARNING]
> **SAFETY & LIABILITY DISCLAIMER:** Manual HP Embedded Controller fan control is currently available. CPU power tuning and temperature-driven automation are disabled pending a safer hardware backend. Use fan controls responsibly; the developer is not responsible for hardware damage or data loss.

NiyanTraK is an open-source Windows hardware utility for HP Victus, Omen, and Pavilion Gaming laptops. Manual HP fan control is currently available; CPU power tuning is temporarily disabled pending a safer hardware backend.

> [!NOTE]
> **SECURITY NOTICE:** The legacy RyzenAdj/WinRing0 backend has been removed because it relied on a vulnerable kernel driver (CVE-2020-14979). CPU power tuning, CPU temperature telemetry, Smart Auto fan curves, and temperature-dependent stress testing are temporarily disabled until a reviewed, safer hardware-access backend is available. Manual HP fan control remains available. Do not restore or whitelist the old driver.


> [!IMPORTANT]
> **ADMINISTRATOR ELEVATION REQUIRED:** NiyanTraK requires Administrator permissions for HP Embedded Controller fan-control operations through `OmenHwCtl.ps1`. CPU power tuning is currently disabled.

---

## Preview & Screenshots

<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="NiyanTraK Dashboard" width="48%"/>
  <img src="docs/screenshots/fancurve.png" alt="NiyanTraK Fan Curve" width="48%"/>
</div>

---

## Project Status: Beta Rollout
NiyanTraK is currently in an active **Beta** stage. While it has been extensively tested, low-level hardware communication can behave differently across BIOS revisions. Please monitor your system telemetry when applying custom settings.

### Tested & Verified Hardware
The utility has been successfully tested on the following laptop models:
- **HP Victus 15 / 16** (AMD Ryzen 5 5600H)
- **HP Pavilion Gaming** (AMD Ryzen 5 5600H)
- **HP Victus 15 / 16** (AMD Ryzen 5 8645HS)

*Note: While designed for HP laptops, other systems can override safety block limits at their own risk using the "Disable Safety Limits" toggle in the interface.*

---

## Telemetry & Debug Logs

Application diagnostic logs and exported reports are saved in your user profile's standard documents folder:

* **Log Export Directory:** `%USERPROFILE%\Documents\NTK\` (`C:\Users\<YourUsername>\Documents\NTK\`)

### Log Types Generated
- **Manual Diagnostics:** Created when clicking "Export Logs" on the Fan Curve screen.
  - File: `debug_logs_[timestamp].txt`
- **Scheduled Auto-Export:** Created automatically if auto-export is enabled in settings.
  - File: `Scheduled/scheduled_logs_[timestamp].txt`
- **Shutdown Logs:** Written automatically upon system shutdown/app close to record runtime boundaries.
  - File: `shutdown_debug_logs_[timestamp].txt`


---

## Key Features

- **Manual Fan Control**: Set HP fan levels through the supported OmenHwCtl Embedded Controller interface.
- **CPU Power Tuning & Telemetry**: Temporarily disabled while the vulnerable WinRing0 dependency is removed and a safer backend is evaluated.
- **Smart Auto Fan Curves & Stress Testing**: Temporarily disabled because both depend on trustworthy CPU temperature telemetry and automatic thermal safeguards.
- **Persistent PowerShell Daemon**: Low-latency Embedded Controller writes bypass startup overheads (<20ms delay).
- **First-Boot Verification**: Automatic Windows Registry queries check BIOS compatibility.

---

## Getting Started

### Prerequisites

To compile NiyanTraK from source, make sure you have the following installed:
1. **Node.js** (v18+)
2. **Rust & Cargo** (v1.75+)
3. **C++ Build Tools** (via Visual Studio Installer)

### Installation & Build

1. Clone the repository:
   ```bash
   git clone https://github.com/dhr-dev/niyantrak.git
   cd niyantrak
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Run in Development Mode:
   To simplify setup and handle the required Administrator elevation automatically, we provide a bootstrap script:
   ```bash
   npm run dev-up
   ```
   *This executes `dev-up.ps1` under the hood, which will prompt a Windows User Account Control (UAC) dialog for elevation and launch the elevated development server.*

4. Build Production Bundle Installer:
   ```bash
   npm run tauri build
   ```
   The compiled `.msi` and `.exe` installers will be generated under `src-tauri/target/release/bundle/`.

---

## License

This project is licensed under the [GPL-3.0 License](LICENSE) - see the LICENSE file for details.

---

## Credits & Acknowledgements

NiyanTraK relies on and is inspired by the following open-source hardware projects:

- **[RyzenAdj](https://github.com/FlyGoat/RyzenAdj)** (historical dependency): Previously used for AMD APU power-limit control. The integration has been removed because its bundled Windows backend relied on the vulnerable WinRing0 driver.
- **[OmenHwCtl](https://github.com/GeographicCone/OmenHwCtl)** (`https://github.com/GeographicCone/OmenHwCtl`): Developed by GeographicCone and contributors. It provides the underlying HP BIOS WMI Embedded Controller commands (`OmenHwCtl.ps1`) for fan control operations.
- **[fanControl](https://github.com/Giacomix02/fanControl)** (`https://github.com/Giacomix02/fanControl`): Developed by Giacomix02. This project served as the initial reference and introduced us to utilizing OmenHwCtl Embedded Controller command mappings.

Many thanks to the developers of these projects for their contribution to the PC hardware customization community!

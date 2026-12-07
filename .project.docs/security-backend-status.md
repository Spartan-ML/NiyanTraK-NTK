# Hardware backend security status

## Removed legacy backend

The bundled RyzenAdj Windows distribution used WinRing0 and InpOut-related components. WinRing0 is affected by CVE-2020-14979 and is detected by Microsoft Defender as a vulnerable driver. NiyanTraK no longer bundles or launches that distribution.

Do not restore the legacy driver, create antivirus exclusions, disable Memory Integrity, or ask users to weaken Windows security controls.

## Temporarily unavailable functionality

- CPU power-limit changes and CPU temperature telemetry
- Smart Auto fan curves and temperature-based fan safety automation
- CPU stress testing, which requires continuous temperature monitoring and thermal shutdown

Manual HP fan control through the separate OmenHwCtl PowerShell interface remains available.

## Requirements before re-enabling CPU features

A replacement must use a maintained, signed and reviewed hardware-access mechanism, must not ship a vulnerable generic kernel driver, and must provide reliable sensor readback and fail-safe behavior. Installing any system driver must be explicit and separately consented to by the user. The feature must remain unavailable if the driver or sensor is missing, blocked, or reports invalid values.

A future PawnIO integration is a possible direction, not an implemented or validated replacement.

use serde_json::json;
use std::process::Command;
use std::sync::OnceLock;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[derive(serde::Serialize, serde::Deserialize, Debug, Clone)]
pub struct RyzenAdjResponse {
    pub success: bool,
    pub message: String,
    pub data: Option<serde_json::Value>,
}

const CPU_BACKEND_DISABLED: &str = "CPU power tuning and temperature telemetry are temporarily disabled. The previous backend depended on the vulnerable WinRing0 kernel driver, which has been removed. A reviewed, safer hardware-access backend is required before these features can be re-enabled.";

fn unavailable_response() -> RyzenAdjResponse {
    RyzenAdjResponse {
        success: false,
        message: CPU_BACKEND_DISABLED.to_string(),
        data: Some(json!({ "telemetry_available": false })),
    }
}

pub fn set_performance_mode() -> RyzenAdjResponse { unavailable_response() }
pub fn set_balanced_mode() -> RyzenAdjResponse { unavailable_response() }
pub fn set_silent_mode() -> RyzenAdjResponse { unavailable_response() }
pub fn set_custom_limits(_tdp_watts: u32, _temp_limit: u32) -> RyzenAdjResponse { unavailable_response() }
pub fn get_cpu_status() -> RyzenAdjResponse { unavailable_response() }

pub fn get_dgpu_brand() -> &'static str {
    static BRAND: OnceLock<String> = OnceLock::new();
    BRAND.get_or_init(|| {
        let mut cmd = Command::new("powershell");
        cmd.args(["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_VideoController | Select-Object -ExpandProperty Name"]);
        #[cfg(windows)]
        cmd.creation_flags(0x08000000);
        if let Ok(output) = cmd.output() {
            let names = String::from_utf8_lossy(&output.stdout).to_uppercase();
            if names.contains("NVIDIA") || names.contains("GEFORCE") || names.contains("RTX") || names.contains("GTX") { "NVIDIA".to_string() }
            else if names.contains("RADEON") || names.contains("AMD") { "AMD".to_string() }
            else { "UNKNOWN".to_string() }
        } else { "UNKNOWN".to_string() }
    })
}

pub fn get_cpu_brand_name() -> &'static str {
    static CPU_NAME: OnceLock<String> = OnceLock::new();
    CPU_NAME.get_or_init(|| {
        let mut cmd = Command::new("powershell");
        cmd.args(["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Processor | Select-Object -ExpandProperty Name"]);
        #[cfg(windows)]
        cmd.creation_flags(0x08000000);
        if let Ok(output) = cmd.output() {
            let raw = String::from_utf8_lossy(&output.stdout).trim().to_string();
            raw.split(" w/").next().unwrap_or(&raw).split(" with").next().unwrap_or(&raw).trim().to_string()
        } else { "Unknown CPU".to_string() }
    })
}

#[cfg(test)]
mod tests {
    use super::{get_cpu_status, set_balanced_mode, set_custom_limits, set_performance_mode, set_silent_mode};
    #[test]
    fn legacy_cpu_backend_is_explicitly_unavailable() {
        for response in [get_cpu_status(), set_performance_mode(), set_balanced_mode(), set_silent_mode(), set_custom_limits(35, 80)] {
            assert!(!response.success);
            assert!(response.message.contains("WinRing0"));
            assert_eq!(response.data.as_ref().and_then(|v| v.get("telemetry_available")).and_then(serde_json::Value::as_bool), Some(false));
        }
    }
}

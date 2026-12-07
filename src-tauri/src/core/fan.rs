pub fn parse_fan_mode(mode: &str) -> Result<(String, u32), String> {
    let (cpu_level, gpu_level) = match mode {
        "silent" => (19, 19),
        "balanced" | "bed" | "medium" => (30, 30),
        "high" | "turbo" => (34, 34),
        "max" => (39, 39),
        custom => {
            let (cpu, gpu) = custom
                .split_once(':')
                .ok_or_else(|| format!("Unsupported fan mode: {}", mode))?;
            if gpu.contains(':') {
                return Err("Fan level must contain exactly two values.".to_string());
            }

            let parse_level = |value: &str| -> Result<u32, String> {
                if value.is_empty() || !value.bytes().all(|byte| byte.is_ascii_digit()) {
                    return Err("Fan levels must be numeric values.".to_string());
                }

                let level = value
                    .parse::<u32>()
                    .map_err(|_| "Fan level is outside the supported range.".to_string())?;
                if level != 0 && !(8..=39).contains(&level) {
                    return Err("Fan levels must be 0 or between 8 and 39.".to_string());
                }
                Ok(level)
            };

            (parse_level(cpu)?, parse_level(gpu)?)
        }
    };

    Ok((format!("{:02}:{:02}", cpu_level, gpu_level), cpu_level))
}

pub fn apply_fan_mode(mode: &str) -> Result<String, String> {
    let (level, _) = parse_fan_mode(mode)?;

    // Resolve the script relative to the installed executable first.
    let script_path = std::env::current_exe()
        .ok()
        .and_then(|path| path.parent().map(|dir| dir.join("resources").join("OmenHwCtl.ps1")))
        .filter(|path| path.exists())
        .or_else(|| {
            let dev_path = std::path::Path::new("resources").join("OmenHwCtl.ps1");
            dev_path.exists().then_some(dev_path)
        })
        .unwrap_or_else(|| std::path::PathBuf::from("OmenHwCtl.ps1"));

    // PowerShell single-quoted strings escape embedded quotes by doubling them.
    let escaped_script_path = script_path.to_string_lossy().replace('\'', "''");
    let full_command = format!("& '{}' -SetFanLevel '{}'", escaped_script_path, level);

    match crate::core::ps_session::run_command(&full_command) {
        Ok(output) if output.contains("+ OK") && !output.contains("- Failed:") => {
            crate::core::logger::add_log(&format!(
                "Fan Mode - Applied Level [{}], Mode [{}], output: {}",
                level, mode, output.trim()
            ));
            Ok(output)
        }
        Ok(output) => {
            let message = if let Some(error) = output.lines().find(|line| line.contains("- Failed:")) {
                error.trim().to_string()
            } else if output.trim().is_empty() {
                "Fan controller returned no confirmation.".to_string()
            } else {
                format!("Fan controller did not confirm the requested change: {}", output.trim())
            };
            crate::core::logger::add_log(&format!(
                "Fan Mode - Failed Level [{}], Mode [{}]: {}",
                level, mode, message
            ));
            Err(message)
        }
        Err(error) => {
            let message = format!("Failed to execute fan controller: {}", error);
            crate::core::logger::add_log(&format!(
                "Fan Mode - Failed Level [{}], Mode [{}]: {}",
                level, mode, message
            ));
            Err(message)
        }
    }
}

#[derive(serde::Serialize, serde::Deserialize, Debug, Clone)]
pub struct FanCurvePoint {
    pub temp: f64,
    pub level: u32,
}

#[derive(serde::Serialize, serde::Deserialize, Debug, Clone)]
pub struct SmartFanConfig {
    pub enabled: bool,
    pub points: Vec<FanCurvePoint>,
    // Removed hysteresis_temp per user request as lower markings act as shift down
    // pub hysteresis_temp: f64,
    pub instant_spool_temp: f64,
    pub average_poll_size: u32,
    pub cooldown_secs: u64,
    pub advanced: bool,
}

impl Default for SmartFanConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            points: vec![
                FanCurvePoint { temp: 40.0, level: 9 },  // 1200 RPM
                FanCurvePoint { temp: 50.0, level: 14 }, // 2000 RPM
                FanCurvePoint { temp: 65.0, level: 19 }, // 2500 RPM (changed 60.0 to 65.0, removed 70.0 point per user request)
                FanCurvePoint { temp: 75.0, level: 26 }, // 3800 RPM
                FanCurvePoint { temp: 80.0, level: 29 }, // 4200 RPM
                FanCurvePoint { temp: 85.0, level: 32 }, // 5000 RPM
                FanCurvePoint { temp: 90.0, level: 39 }, // 5700 RPM
            ],
            // hysteresis_temp: 3.0,
            instant_spool_temp: 85.0,
            average_poll_size: 3,
            cooldown_secs: 10,
            advanced: false,
        }
    }
}

pub struct SmartFanState {
    pub config: SmartFanConfig,
    pub temp_history: Vec<f64>,
    pub last_applied_level: u32,
    pub manual_target_level: u32,
    pub last_applied_time: u64,
    pub has_applied: bool,
}

impl Default for SmartFanState {
    fn default() -> Self {
        Self {
            config: SmartFanConfig::default(),
            temp_history: Vec::new(),
            last_applied_level: 0,
            manual_target_level: 0,
            last_applied_time: 0,
            has_applied: false,
        }
    }
}

pub fn interpolate_fan_level(temp: f64, points: &[FanCurvePoint]) -> u32 {
    if points.is_empty() {
        return 30; // default fallback
    }

    let mut sorted_points = points.to_vec();
    sorted_points.sort_by(|a, b| a.temp.partial_cmp(&b.temp).unwrap_or(std::cmp::Ordering::Equal));

    // If temp is below the first point's temperature, run at the first point's level
    if temp < sorted_points[0].temp {
        return sorted_points[0].level;
    }

    // Find the highest point whose temperature threshold is met
    let mut selected_level = sorted_points[0].level;
    for pt in &sorted_points {
        if temp >= pt.temp {
            selected_level = pt.level;
        } else {
            break;
        }
    }

    selected_level
}

pub fn process_smart_fan(temp: f64, skin_temp: f64, state: &mut SmartFanState) -> (u32, f64, bool, bool) {
    if !state.config.enabled {
        return (0, 0.0, false, false);
    }

    // Ignore invalid/glitched temperature readings (e.g. <= 20°C or > 120°C)
    if temp <= 20.0 || temp > 120.0 {
        let last_valid_decision = if state.temp_history.is_empty() {
            temp
        } else {
            state.temp_history.iter().sum::<f64>() / state.temp_history.len() as f64
        };
        return (state.last_applied_level, last_valid_decision, false, false);
    }

    // Add temp to rolling queue
    state.temp_history.push(temp);
    
    // Maintain rolling average size based on user configuration
    let poll_size = state.config.average_poll_size.max(1) as usize;
    while state.temp_history.len() > poll_size {
        state.temp_history.remove(0);
    }

    // Calculate rolling average
    let rolling_avg_temp = if state.temp_history.is_empty() {
        temp
    } else {
        let sum: f64 = state.temp_history.iter().sum();
        sum / state.temp_history.len() as f64
    };

    let min_lvl = if state.config.advanced { 0 } else { 8 };
    
    // Interpolate raw level for instant spool-up check
    let raw_target_level = interpolate_fan_level(temp, &state.config.points).clamp(min_lvl, 39);

    // Spool up instantly only if raw temp > threshold AND it calls for a higher speed
    let is_instant = temp > state.config.instant_spool_temp && raw_target_level > state.last_applied_level;

    let decision_temp = if is_instant {
        temp
    } else {
        rolling_avg_temp
    };

    let target_level = interpolate_fan_level(decision_temp, &state.config.points);
    let mut target_level = target_level.clamp(min_lvl, 39);

    // Safety overrides: force higher fan levels if temperatures get dangerously high
    if temp >= 95.0 || skin_temp >= 56.0 {
        target_level = target_level.max(39);
    } else if temp >= 90.0 || skin_temp >= 52.0 {
        target_level = target_level.max(30);
    }

    let current_time = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();

    let should_apply = !state.has_applied
        || target_level > state.last_applied_level
        || (target_level < state.last_applied_level
            && current_time.saturating_sub(state.last_applied_time) >= state.config.cooldown_secs);

    let mut applied_change = false;
    if should_apply {
        let padded = format!("{:02}", target_level);
        match apply_fan_mode(&format!("{}:{}", padded, padded)) {
            Ok(_) => {
                state.last_applied_level = target_level;
                state.last_applied_time = current_time;
                state.has_applied = true;
                applied_change = true;
            }
            Err(error) => {
                crate::core::logger::add_log(&format!(
                    "Smart Fan - Failed to apply level {}: {}",
                    target_level, error
                ));
            }
        }
    }

    (state.last_applied_level, decision_temp, is_instant, applied_change)
}


#[cfg(test)]
mod tests {
    use super::parse_fan_mode;

    #[test]
    fn parses_supported_named_modes() {
        assert_eq!(parse_fan_mode("silent").unwrap(), ("19:19".to_string(), 19));
        assert_eq!(parse_fan_mode("balanced").unwrap(), ("30:30".to_string(), 30));
        assert_eq!(parse_fan_mode("high").unwrap(), ("34:34".to_string(), 34));
        assert_eq!(parse_fan_mode("max").unwrap(), ("39:39".to_string(), 39));
    }

    #[test]
    fn parses_independent_fan_levels() {
        assert_eq!(parse_fan_mode("08:39").unwrap(), ("08:39".to_string(), 8));
        assert_eq!(parse_fan_mode("0:0").unwrap(), ("00:00".to_string(), 0));
    }

    #[test]
    fn rejects_invalid_or_unsafe_fan_levels() {
        assert!(parse_fan_mode("40:20").is_err());
        assert!(parse_fan_mode("7:20").is_err());
        assert!(parse_fan_mode("10:20:30").is_err());
        assert!(parse_fan_mode("10; Write-Output hacked:20").is_err());
        assert!(parse_fan_mode("unknown").is_err());
    }
}

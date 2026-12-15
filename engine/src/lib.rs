/// Advance one survival meter. Meter IDs are food (0), water (1), and stamina (2).
#[no_mangle]
pub extern "C" fn survival_meter(
    value: f64,
    movement: f64,
    running: f64,
    storm: f64,
    dt: f64,
    meter: u32,
) -> f64 {
    let rate = match meter {
        0 => -(0.09 + 0.055 * movement),
        1 => -(0.13 + 0.08 * movement + 0.08 * storm),
        _ if running > 0.0 => -10.0,
        _ => 8.0,
    };
    (value + rate * dt).clamp(0.0, 100.0)
}

#[cfg(test)]
mod tests {
    use super::survival_meter;

    #[test]
    fn weather_and_movement_increase_water_use() {
        assert!(survival_meter(80.0, 1.0, 0.0, 1.0, 60.0, 1)
            < survival_meter(80.0, 0.0, 0.0, 0.0, 60.0, 1));
    }

    #[test]
    fn stamina_runs_out_and_recovers_within_bounds() {
        assert_eq!(survival_meter(7.0, 1.0, 1.0, 0.0, 1.0, 2), 0.0);
        assert_eq!(survival_meter(98.0, 0.0, 0.0, 0.0, 1.0, 2), 100.0);
    }
}

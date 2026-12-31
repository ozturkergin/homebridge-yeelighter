# Changelog

## [1.0.2] - 2026-12-31

### Fixed
- Added exponential backoff (`5s` up to `60s`) for device reconnection attempts when a light is unreachable.
- Deduplicated repeated device error logs so identical offline errors (e.g., `EHOSTUNREACH`) are logged once as a clean warning instead of spamming the log on every retry.
- Fixed an interval timer leak across reconnects and avoided overlapping reconnect attempts while a connection or backoff timer is already active.

## [1.0.1] - 2026-07-26

### Fixed
- Updated logging logic to log state updates only when setting values actually change, eliminating repeated log spams when polling characteristics (such as `getHue`) or when device settings remain unchanged.

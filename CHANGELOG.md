# Changelog

## [1.0.1] - 2026-07-26

### Fixed
- Updated logging logic to log state updates only when setting values actually change, eliminating repeated log spams when polling characteristics (such as `getHue`) or when device settings remain unchanged.

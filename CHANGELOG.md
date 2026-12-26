# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.2.0] - 2026-11-30

### Added

- Hourly Ameren Illinois prices: one device with four sensors (current price, next hour, day average and maximum), low and high thresholds, refresh interval and a "Test the connection" button.
- Scene trigger `price_level_changed`, scene action `refresh_prices` and dashboard widget `price_status`.
- German and Spanish translations of the manifest, the messages and the documentation.

### Changed

- The integration is cloud-only and limited to the United States (`countries: ["US"]`, Gladys 5.3.0 or later).

### Removed

- The template demo devices, the Open-Meteo example and their tests.

## [1.1.0] - 2026-11-30

### Added

- First version of the Ameren Power Smart Pricing integration, created from the Gladys JavaScript template.

[Unreleased]: https://github.com/gboulvin/gladys-ameren-power-smart-pricing/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-ameren-power-smart-pricing/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-ameren-power-smart-pricing/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-ameren-power-smart-pricing/releases/tag/v1.1.0

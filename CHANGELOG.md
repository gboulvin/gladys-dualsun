# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- DualSun cloud integration: one device per installation with electrical power, energy today, thermal power and water temperature sensors.
- Scene trigger `site_status_changed`, scene action `refresh_data`, dashboard widget `solar_status`, and a "Test the connection" action.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Changed

- Gladys SDK checked: `@gladysassistant/integration-sdk` 0.16.1 is already the latest version.

### Removed

- The template demo code (weather station, plug, light, camera, motion sensor, switch) with its manifest entries and tests.

[Unreleased]: https://github.com/gboulvin/gladys-dualsun/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-dualsun/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-dualsun/releases/tag/v1.1.0

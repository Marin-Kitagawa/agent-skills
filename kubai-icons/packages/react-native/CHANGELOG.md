# kubai-icons-react-native

## 0.41.1

### Patch Changes

- Clicking an icon in Chromium browsers no longer draws a focus ring around it, and Tab no longer stops at an icon that has no `tabindex`. An icon with a `tabindex` still takes focus, plays its motion on keyboard focus and shows the ring. ([#444](https://github.com/kubai087/kubai-icons/pull/444))
- Updated dependencies:
  - kubai-icons@0.41.1

## 0.41.0

### Minor Changes

- Add 17 icons for the internet of things and smart homes in all three styles: `iot`, `iot-device`, `smart-home`, `iot-cloud`, `iot-module`, `motion-sensor`, `door-sensor`, `water-leak-sensor`, `gas-detector`, `air-quality-monitor`, `smart-hub`, `control-panel`, `smart-plug`, `humidifier`, `robot-mower`, `pet-feeder` and `electricity-meter`. 23 devices that lacked a style now have all three: 18 two-tone and 11 line icons. ([#429](https://github.com/kubai087/kubai-icons/pull/429))
  
  Add 36 icons for the back office of an IoT platform, also in all three styles: `device-provisioning`, `device-pairing`, `device-group`, `sub-device`, `device-shadow`, `digital-twin`, `thing-model`, `device-key`, `device-simulator`, `device-map`, `firmware`, `firmware-update`, `telemetry`, `command-downlink`, `time-series`, `threshold`, `payload`, `data-forwarding`, `message-broker`, `message-queue`, `message-topic`, `protocol-adapter`, `api-gateway`, `rule-engine`, `condition-branch`, `scene-automation`, `scheduled-task`, `remote-debug`, `remote-config`, `version-rollback`, `geofence`, `energy-analysis`, `edge-computing`, `multi-tenant`, `data-screen` and `event-log`.
  
  Add 17 more devices for homes, buildings and gardens in all three styles: `hygrometer`, `smart-knob`, `video-intercom`, `dehumidifier`, `water-heater`, `water-purifier`, `range-hood`, `rice-cooker`, `air-fryer`, `light-strip`, `pet-fountain`, `water-meter`, `smart-valve`, `circuit-breaker`, `sprinkler`, `soil-sensor` and `weather-station`.
  
  Add 24 more icons for running an IoT platform in all three styles: `device-online`, `device-offline`, `device-restart`, `factory-reset`, `device-inspection`, `maintenance-plan`, `device-calibration`, `device-diagnosis`, `alarm-rule`, `alarm-log`, `work-order`, `approval`, `data-collection`, `point-table`, `serial-port`, `fieldbus`, `mesh-network`, `driver-manager`, `product-management`, `role-permission`, `allowlist`, `canary-release`, `data-usage` and `scada-screen`.

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.41.0

## 0.40.0

### Minor Changes

- Add two line icons, `rotate-to-landscape` and `rotate-to-portrait`: a phone, the outline of where it will lie, and the way it turns. On hover the phone turns a quarter about a fixed point, rests and turns back. Submitted by @AprDeci. ([#424](https://github.com/kubai087/kubai-icons/pull/424))

### Patch Changes

- Move the badges of the line folders down to the folder's own corner, clear of the line inside it: `folder-plus`, `folder-minus`, `folder-check`, `folder-x`, `folder-search`, `folder-lock`, `folder-up`, `folder-down`, `folder-symlink`, `folder-input` and `folder-output`. The position comes from an icon submitted by @AprDeci. ([#424](https://github.com/kubai087/kubai-icons/pull/424))
- Updated dependencies:
  - kubai-icons@0.40.0

## 0.39.1

### Patch Changes

- Fix `npx kubai-icons-style sharp` stopping with "is not drawn alike at any two strokes" when a project uses `cloud-sun-rain`, `cloud-upload`, `folder-output`, `server-crash` or `landmark-ai`. If the style engine ever fails to draw an icon, the command now keeps that icon round, names it and draws the others. ([#412](https://github.com/kubai087/kubai-icons/pull/412))
  
  In sharp shapes, line ends beside another part keep an even distance as the stroke gets wider, which changes about 30 icons slightly, most of them only at stroke 3. The lightning badge of `server-crash`, `database-zap` and `plug-zap` has its side points cut flat, so it no longer touches the server. The round icons are unchanged. Style engine 0.2.2.
- Updated dependencies:
  - kubai-icons@0.39.1

## 0.39.0

### Minor Changes

- React Native line icons can be drawn from round to sharp: `npx kubai-icons-style` now redraws the icons a project imports from `kubai-icons-react-native/line`. ([#411](https://github.com/kubai087/kubai-icons/pull/411))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.39.0

## 0.38.0

### Minor Changes

- Add the layered icons, at `kubai-icons-react-native/layered`. Their shadow and edge light are drawn as paths instead of SVG filters, which are slow on Android. ([#405](https://github.com/kubai087/kubai-icons/pull/405))

### Patch Changes

- Require NSGo v0.8.0 in the NSGo module. `View` now takes theme colors such as `core.ColorAccent` in every color option and follows them as the theme changes. `SVG` takes literal colors only, so pass a theme color through `cx.ResolveColor` first. The npm packages themselves are unchanged. ([#404](https://github.com/kubai087/kubai-icons/pull/404), thanks [@oneo-me](https://github.com/oneo-me))
- Updated dependencies:
  - kubai-icons@0.38.0

## 0.37.0

### Minor Changes

- Add `kubai-icons-react-native`, a package for React Native and Expo with the two-tone and line icons and their motion, drawn with `react-native-svg`. ([#397](https://github.com/kubai087/kubai-icons/pull/397))

### Patch Changes

- End a repeating line motion, such as `wifi`, after the cycle it is let go in. On a slow page it could miss the end and play whole cycles more. ([#397](https://github.com/kubai087/kubai-icons/pull/397))
- Fix a faint light seam between the slash and the object in the 53 line icons with a slash, such as `bell-off`. It showed most in the `fill` variant. The gap on the other side of the slash keeps its width. ([#398](https://github.com/kubai087/kubai-icons/pull/398))
  
  In the line and two-tone styles both ends of the slash now come clear out of the object. `headphones-off` has slightly shorter ear cups for it, and `flask-off` loses a stray scrap in the `fill` variant.
- Updated dependencies:
  - kubai-icons@0.37.0

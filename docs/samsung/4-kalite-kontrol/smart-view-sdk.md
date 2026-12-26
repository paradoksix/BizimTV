---
kaynak: https://developer.samsung.com/smarttv/develop/development-checklist/smart-view-sdk.html
indirilme: 2026-12-26
---

# Smart View SDK

This topic describes test cases and pass criteria related to Smart View SDK features.

**SV-SV-01** (TV: Yes, HTV: Yes)

If the application implements Smart View SDK mobile integration features, connect the TV and a mobile device to the same network AP. Check that the mobile integration works properly.

Pass criteria:

- The mobile application launches the installed or cloud-based TV application and plays the selected content.
- If the mobile application launches a TV application that is not installed, the TV application is installed and plays the selected content.
- The mobile application features, such as playback controls, work properly.
- Related Info: [Smart View SDK](https://developer.samsung.com/SmartTV/develop/extension-libraries/smart-view-sdk/introduction.html)

**SV-SV-02** (TV: Yes, HTV: Yes)

If the application implements Smart View SDK mobile integration features, connect the TV and a mobile device to the same network AP. Check that video casting works properly.

Pass criteria:

- On the mobile application, the Samsung-provided cast icon is shown in the upper-right corner.
- When the cast icon is clicked, a list of available devices to connect to is shown.
- While connecting to a device, the cast icon is animated.
- When the connection is established, the cast icon shows the "connected" status.
- In the mobile application player view, in portrait and landscape modes, the cast icon is shown in the upper-right corner.
- While the mobile device is connected, there is only 1 option (disconnect). After the mobile device has disconnected, the TV application stays open.
- Various connection error scenarios are handled by showing appropriate messages. Examples of scenarios include:
  - The TV application needs to be installed or updated.
  - The TV application does not support the Smart View SDK features.
  - The TV application does not support the specific TV model.
- Related Info: [Smart View SDK](https://developer.samsung.com/SmartTV/develop/extension-libraries/smart-view-sdk/introduction.html)

---
kaynak: https://developer.samsung.com/smarttv/develop/development-checklist/mandatory-features.html
indirilme: 2026-12-26
---

# Mandatory Features for Quality

The following table lists the essential application features that are checked before the application can be published on Samsung Apps TV.

Table 1. Mandatory features

| Cateory | Feature | Related Info | Support |  |  |
| --- | --- | --- | --- | --- | --- |
| Cateory | Feature | Related Info | TV | HTV | Signage |
| General | The application must function without errors, crashing, freezing, or unintended functionality. | • [TV Simulator](../2-sdk-kullanimi/tv-simulator.md)<br>• [TV Emulator](../2-sdk-kullanimi/tv-emulator.md)<br>• [TV Device](../2-sdk-kullanimi/tv-device.md) | Yes | Yes | Yes |
| General | The "Return" key policy must be followed. | • [Terminating Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/terminating-applications.html) | Yes | Yes | Yes<br>(LFD only) |
| Account | Uninstalling the application must delete all application data from the TV, including user data, such as account information. | - | Yes | Yes | No |
| Connection | When the network is disconnected, a notification popup must be shown to the user to inform them of the network status. | • [Checking Network Status](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/checking-network-status.html) | Yes | Yes | Yes |
| Media playback | Playback-related features must be functional. | • [Multimedia](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html) | Yes | Yes | Yes |
| Media playback | The screensaver must not appear during video playback. | • [Setting Screensaver](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/setting-screensaver.html) | Yes | Yes | Yes |
| Media playback | If available, subtitles must be synchronized with the media. | • [Subtitles](https://developer.samsung.com/SmartTV/develop/guides/multimedia/subtitles.html) | Yes | Yes | Yes |
| Multitasking | The application must implement multitasking. | • [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html) | Yes | No | Yes<br>(IWB only) |
| Performance | The application must take at most 10 seconds to launch, from clicking the application icon to displaying its first page. A 5-second launch time is ideal. | • [Launch Time Optimization](https://developer.samsung.com/SmartTV/develop/guides/application-performance-improvement/launch-time-optimization.html) | Yes | Yes | Yes |
| Privileges | Privileges required for security-sensitive APIs must be declared in the "config.xml" file. | • [Configuring Web Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/configuring-tv-applications.html) | Yes | Yes | Yes |

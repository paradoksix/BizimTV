---
kaynak: https://developer.samsung.com/smarttv/develop/faq/application-testing.html
indirilme: 2026-12-26
---

## Application Testing Q&A

The following questions are related to testing applications.

FAQ Search Form

Search

Q1. Can I test my application without using the Tizen Studio IDE?

To test your application on a TV, you must use the Tizen Studio IDE. You can also use the USB Demo Packaging Tool, available in the Samsung Apps TV Seller Office.

You can test your application on the emulator without using the IDE. [The Tizen Studio Command Line Interface (CLI)](../2-sdk-kullanimi/command-line-interface.md) provides functionalities for installing, running, and uninstalling applications.

TV

HTV

#tizen studio ide

Q2. How do I test my application on a Samsung Smart TV?

To install and test your application on a TV, you must connect the TV and the Tizen Studio. For more information, see [TV Device](../2-sdk-kullanimi/tv-device.md).

If you do not have access to an actual Samsung Smart TV, you can also test your application in the [TV emulator](../2-sdk-kullanimi/tv-emulator.md).

TV

HTV

#tv emulator

Q3. How do I enable Developer Mode on the TV?

Before connecting a Samsung Smart TV to the Tizen Studio, you must enable Developer Mode on the TV. For more information, see [Connecting the TV and SDK](../2-sdk-kullanimi/tv-device.md).

**Note**: If the TV has the "Samsung Instant On" feature enabled, you must power-cycle the TV (disconnect and reconnect the power source) at the reboot step.

TV

HTV

#developer mode

Q4. How do I connect my TV to the Tizen Studio?

To connect a Smart TV to the Tizen Studio, you must enable Developer Mode on the TV, connect the TV and your computer to the same network, and launch the Remote Device Manager in the Tizen Studio. For more information, see [TV Device](../2-sdk-kullanimi/tv-device.md).

TV

HTV

#connect tv

#tizen studio

Q5. I am unable to connect my TV to the Tizen Studio. How do I fix this?

Make sure that you have connected the TV and computer to the same network, and enabled Developer Mode on the TV. For more information, see [TV Device](../2-sdk-kullanimi/tv-device.md).

You can also try to connect the TV to the Tizen Studio without using the Remote Device Manager:

1. On the TV, enable Developer Mode.
2. In the Windows® command prompt, navigate to your `<Tizen Studio>\tools` directory.
3. Enter the `sdb connect <your TV IP address>` command.

TV

HTV

#unable to connect tv

Q6. While testing my application on a TV, I experienced a bug. Why am I unable to reproduce it on the TV emulator?

The emulator and the TV environments are very similar, but there are some differences at the hardware level. For more information, see [Emulator Limitations](../2-sdk-kullanimi/tv-emulator/emulator-limitations.md).

Make sure you perform the final testing of your application on the TV.

The TV emulator does not support hotel TV environment.

TV

HTV

#unable to reproduce bug

Q7. I am testing my application on a TV. Why is the application uninstalled when I switch off the TV?

Applications installed to a TV through the Tizen Studio are uninstalled when the TV is switched off or disconnected from the Tizen Studio. This is the intended platform behavior.

TV

HTV

#application uninstalled

Q8. How do I use the TV emulator?

The TV emulator is a virtual machine that reduces the inconvenience of testing the application on a real device, by providing an environment similar to a real TV. For information about using the emulator, see [TV Emulator](../2-sdk-kullanimi/tv-emulator.md).

TV

HTV

#tv emulator

Q9. How can I test application prelaunching?

Prelaunching allows several applications to load in the background when the Samsung TV is switched on. When the user runs a prelaunched application, it launches immediately with no loading time. Prelaunching is supported on the TV emulator. For more information, see [Prelaunching Applications](../5-uygulama-gelistirme/prelaunching-applications.md).

TV

#prelaunching application

Q10. How can I test DRM-protected content playback?

You can test DRM-protected content playback on an actual TV.

Due to possible security issues, using DRM functions in the emulator is not possible. DRM-protected content can only be played back on a real device.

TV

HTV

#drm

Q11. How can I analyze application performance?

You can use the [Web Inspector](../2-sdk-kullanimi/web-inspector.md) to help you optimize your Web applications. It provides a debugging environment, and allows you to inspect the CSS and layout of HTML pages, and monitor resource and network usage.

TV

HTV

#application performance

#analyze

Q12. Which TV model is best for testing my application?

Select a model based on the [media formats](../6-ozellikler/media-specifications.md) you want to support. For information on which TV models are included in each model group, see [TV Model Groups](../6-ozellikler/tv-model-groups.md).

TV

#tv model

Q13. How do I test a hosted application on the TV?

For information about testing hosted applications on a TV, contact your Samsung Apps TV Seller Office Content Manager.

**Note**: To create hosted applications, you must be a member of a Seller Office partner group.

TV

HTV

#hosted application

Q14. When I close my application during testing, the Web Inspector is disconnected. How can I avoid this?

When no applications are running on the TV or emulator, the Web socket connection to the computer closes, disconnecting the Web Inspector. To prevent Web Inspector disconnection:

1. To install your application on the TV or emulator and launch the Web Inspector, run the application in debug mode from the Tizen Studio.
2. When the Web Inspector finishes loading, launch a different application from the Smart Hub.
3. Return to the Smart Hub and launch your application.
   The first application remains running but hidden, and prevents the Web Inspector from disconnecting when you close your application.

TV

HTV

#web inspector

#disconnection

Q15. Is automated testing supported?

No. Automated testing is not supported on Samsung TVs.

Additionally, the [Automatic Testing Tools](https://developer.samsung.com/SmartTV/develop/tools/tv-extension/archive.html) provided for Samsung Legacy Platform are no longer supported.

TV

HTV

#automated testing

Q16. Do applications generate crash logs?

TV applications do not support generating crash logs. However, you can detect when the application stops or closes unexpectedly, by implementing a software watchdog timer.

TV

HTV

#crash log

Q17. Can I simulate accessing application content from another country?

Yes. To test accessing content from another country or region, connect the TV to the Internet through a VPN.

TV

HTV

#accessing application content

#geolocation

#vpn

Q18. Can I retrieve network traffic statistics during application testing?

You can view network traffic statistics in the [Web Inspector](../2-sdk-kullanimi/web-inspector.md). However, the Web Inspector detects only ordinary Web traffic. It does not detect network traffic from, for example, media playback using the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md).

TV

HTV

#network traffic

#statistics

Q19. Why am I unable to test my application with the Web Inspector?

The Web Inspector does not work properly with Samsung TVs on later versions of Google Chrome™. You can try using an [older Google Chrome™ version](http://www.slimjet.com/chrome/google-chrome-old-version.php).

TV

HTV

#unable to test application

#web inspector

Q20. Can I perform memory profiling on my TV application?

No. For security reasons, the Tizen Studio Dynamic Analyzer is not supported on Samsung TVs.

TV

HTV

#memory profiling

Q21. Can I obtain root access to the TV through the "sdb" tool?

No. It is not possible to obtain root access to the TV.

TV

HTV

#root access

Q22. Can I retrieve system logs from the TV using the "sdb" tool?

No. The `sdb` logging feature is not supported on Samsung TVs. It is not possible to retrieve system logs.

TV

HTV

#sdb tool

#system log

Q23. When testing the application through the Tizen Studio, I get the "Error 205 (unable to download)" error. How do I resolve this?

This error is related to a certificate issue. Try [creating a new certificate profile](../1-kurulum/creating-certificates.md), making sure you select the distributor certificate privilege level you need, then building the project with the new certificate profile.

TV

HTV

#privilege level

#tizen studio

#error

Q24. When testing the application through the Tizen Studio, I get the "Error 118 (unable to install)" error. How do I resolve this?

If you have modified the content of a ".wgt" file after packaging it, it can no longer be installed. You must build the package again through the Tizen Studio.

TV

HTV

#wgt file

#tizen studio

#error

Q25. Why am I unable to test a ".tpk" application package on the TV?

Samsung TVs support only Web applications (".wgt" files). They do not support native applications (".tpk" files).

TV

HTV

#tpk file

Q26. Can I install certificates on a Samsung TV proxy, and test secure and unsecure network traffic?

No. Testing by proxy is not supported on Samsung TVs.

TV

HTV

#proxy

#network traffic

#security certificate

Q27. Can I test a Samsung TV application on other hardware running Tizen, such as a Raspberry Pi?

No. To test Samsung TV applications, the device must have access to the Tizen and Samsung Product APIs. The Samsung Product API is only available on Samsung devices.

TV

HTV

#samsung product api

#hardware

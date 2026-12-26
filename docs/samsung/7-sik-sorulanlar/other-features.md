---
kaynak: https://developer.samsung.com/smarttv/develop/faq/other-features.html
indirilme: 2026-12-26
---

## Other Features Q&A

The following questions are related to various TV application features.

FAQ Search Form

Search

Q1. What is multitasking?

Multitasking allows you to save the application state when the user launches another application or TV channel, and restore it when the application is resumed.

To be published on Samsung Apps TV, your application must implement multitasking. For more information, see [Multitasking](../5-uygulama-gelistirme/multitasking.md).

**Note**:

Applications for the following model groups do not require multitasking:

- 15_STANDARD2
- 15_ENTRY
- 15_BD
- All 2014 and older model groups

TV

HTV

#multitasking

Q2. Can I implement in-app purchases?

Yes. To offer in-app purchases, you can implement Samsung Checkout in your application. It allows any user with a Samsung Account to register a payment method and use it to make payments on the TV. In addition, Samsung Checkout provides a comprehensive global monetization platform, which allows you to integrate various business models and promotional campaigns into your services. For more information, see [Samsung Checkout](https://developer.samsung.com/SmartTV/develop/guides/samsung-checkout.html).

TV

#samsung checkout

#monetization

#in-app purchase

Q3. Can I implement accessibility text-to-speech support in my application?

Samsung Smart TVs support the accessibility toolkit (ATK) as part of the Web engine. If the user has activated the voice guide feature, the text-to-speech (TTS) engine can read HTML elements on the application screen.

Since 2016 models, the voice guide also supports various roles and descriptions based on the WAI-ARIA (Web Accessibility Initiative - Accessible Rich Internet Applications) standard for Web content accessibility.

For information on implementing voice guide support, see [Text To Speech](../5-uygulama-gelistirme/text-to-speech.md).

TV

HTV

#text to speech

#accessibility

Q4. Can I implement voice control in my application?

No. Voice control is supported only for TV features, such as opening the search panel or adjusting the volume level. It is not supported within applications.

TV

HTV

#voice control

Q5. What are the standard application screen resolutions for Samsung TVs?

The standard screen resolution for Samsung Smart TV applications is 1920x1080 px for UHD models, and 1280x720 px for FHD models. For information on implementing your application to fit TV screens, see [Managing Screen Resolution](../5-uygulama-gelistirme/managing-screen-resolution.md).

TV

HTV

#screen resolution

Q6. How do I enable and disable the screensaver?

You can use the [AppCommon API](../5-uygulama-gelistirme/appcommon-api.md) to enable and disable the screensaver. For more information, see [Setting Screensaver](../5-uygulama-gelistirme/setting-screensaver.md).

TV

HTV

#screensaver

Q7. When my application is resumed, the "getTime()" method retrieves the wrong time. How do I fix this?

When an application is hidden, JavaScript execution is paused, which can affect time calculations. To avoid problems, retrieve the time from a server. For more information, see [Special Multitasking Scenarios](../5-uygulama-gelistirme/multitasking.md).

TV

HTV

#gettime

#multitasking

Q8. How is memory usage monitored to ensure system stability?

Since 2017 model groups, Samsung TVs have a stability-monitoring feature that automatically terminates processes to free up system memory.

Applications installed through the Tizen Studio for testing can use a maximum 120 MB of memory.

TV

HTV

#system memory

Q9. How do I allow my application to be automatically updated on the TV?

Since 2015 models, you can enable or disable the auto update feature for your application, which automatically updates it during regularly-scheduled updates.

On 2015 and 2016 TV models, you can also enable or disable the force update feature for your application, which automatically updates the application when a new version is available, even outside regularly-scheduled updates.

These features are configured in the "config.xml" file. For implementation details, see [Meta Data](../5-uygulama-gelistirme/configuring-tv-applications.md).

TV

HTV

#automatic update

#config xml

Q10. Can I create an overlay application that runs on top of and interacts with another application?

No. Overlay applications are not supported on Samsung TVs.

TV

HTV

#overlay

Q11. How do I implement picture-in-picture functionality in my application?

[Picture-in-picture (PiP)](https://developer.samsung.com/SmartTV/develop/guides/pip-picture-in-picture/managing-pip-windows.html) allows you to display TV source video, such as a TV channel or HDMI input, through a cutout in your application screen. You can implement it using the [TVWindow API](https://developer.samsung.com/SmartTV/develop/api-references/tizen-web-device-api-references/tvwindow-api.html).

TV

HTV

#picture in picture

Q12. Can I hide my application and move to the TV live signal screen instead of to the Smart Hub?

Yes. To hide the application and move directly to the TV live signal screen, use the `launch()` method of the [Application API](../5-uygulama-gelistirme/application-api.md) to launch the "org.tizen.tv-viewer" application.

TV

HTV

#live tv signal

Q13. Can I implement switching between the TV and connected external audio devices, and adjust their volume?

No. Detecting the attached audio devices is not supported. The user must select the active audio device from the TV menu.

By default, the remote control volume keys adjust only the TV volume, but you can use the [TVAudioControl API](../5-uygulama-gelistirme/tvaudiocontrol-api.md) to control the volume level in your application.

TV

HTV

#audio device

#tvaudiocontrol api

#volume

Q14. What is the single sign-on (SSO) feature and how do I implement it?

The SSO feature allows users to save login information to their Samsung Account on the device.

To enable SSO in your application, you must add the following code to your "config.xml" file:

```
<login itemtype="boolean">y</login>
```

For information on implementing the SSO feature, see [Sso API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/sso-api.html).

TV

#single sign on

#config xml

Q15. What is Multi Link Screen (MLS)?

MLS is a feature on 2014 and 2015 TV models that allows the user to divide the TV screen into 2 parts, showing the TV broadcast signal in 1 part and a running application in the other part.

This feature is enabled by default. If you want to disable it for your Tizen application, add the following line to your "config.xml" file:

```
<tizen:metadata key='http://samsung.com/tv/metadata/multiscreen.support' value='false' />
```

TV

#multi link screen

Q16. Are Ticker applications supported?

The Ticker feature, which allowed an application to run as an overlay, is no longer supported. Do not use `ticker` elements in your "config.xml" file.

Since 2015 TV models, you can implement similar [PiP (Picture in Picture)](https://developer.samsung.com/SmartTV/develop/guides/pip-picture-in-picture/managing-pip-windows.html) functionality, to show the TV source through a cut-out in the application screen.

TV

HTV

#picture in picture

#ticker

Q17. What is the "live signal"?

The live signal is the broadcast received by the TV, such as through cable or satellite reception.

TV

HTV

#live signal

Q18. Can I implement a screen capture feature in my application?

No. Screen capture is not supported in Samsung TV applications.

TV

HTV

#screen capture

Q19. Is parental control supported?

Samsung TVs do not include a built-in parental control solution. You must implement your own in the application.

TV

HTV

#parental control

Q20. What are the TV broadcast "serviceName", "channelName", and "sourceID" properties?

In general, the `serviceName` property represents a TV broadcast service, which can have multiple channels defined by `channelName` properties. The encoding used for these properties depends on the broadcaster.

The `sourceID` property uniquely identifies a source for scheduled TV programming.

TV

HTV

#tv broadcast

#servicename

#channelname

#sourceid

Q21. In the "config.xml" file, do I need to set the "devel.api.version" metadata key to the latest API version?

The value of the "'http://samsung.com/tv/metadata/devel.api.version" key within the `tizen:metadata` element defines the API version used in the application. For compatibility reasons, it is not required to be the latest API version; you can specify the minimum version needed to use all application features.

TV

HTV

#metadata

#api version

Q22. Can I enable the "background-support" attribute in the "tizen:setting" element of the "config.xml" file to keep the application running even when it is in the background?

No. Since 2015 TV models, applications are automatically paused when they are hidden. For compatibility reasons, in the "config.xml" file, the `background-support` attribute must be set to "disable". Do not modify it.

TV

HTV

#background support

#config xml

Q23. Why are the CSS styles in my application not working?

Make sure that your application is loading the CSS file. Check that your HTML code is valid and that your stylesheet `link` element is in the following format:

```
<link href="css/style.css" rel="stylesheet" type="text/css" />
```

TV

HTV

#css

Q24. Are Family Hub applications compatible with Samsung TVs?

The [Family Hub](https://developer.samsung.com/family-hub) platform is not fully compatible with that of Samsung Smart TVs. To enable a Family Hub application to run on a Samsung TV, you must modify the application to meet TV application specifications.

TV

#family hub

Q25. Can I develop applications for Samsung professional displays?

For information on developing applications for Samsung professional display solutions, such as digital signage and hotel TVs, see [Samsung D Forum B2B Developers](http://samsungdforum.com/b2b).

TV

HTV

#professional display

Q26. Why am I unable to access the Samsung D Forum site content?

The [Samsung D Forum](http://www.samsungdforum.com) content has been migrated to the Samsung Developers Smart TV site.

TV

HTV

#samsung d forum

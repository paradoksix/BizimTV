---
kaynak: https://developer.samsung.com/smarttv/develop/faq/specifications-and-feature-support.html
indirilme: 2026-12-26
---

# Specifications and Feature Support Q&A

The following questions are related to the specifications for and the features supported by Samsung Smart TVs.

FAQ Search Form

Search

Q1. Which TV models are included in each model group?

For the mapping of Samsung Smart TV product year and lineup with the model groups at the Samsung Apps TV Seller Office, see [TV Model Groups](../6-ozellikler/tv-model-groups.md) for Smart TV or [HTV Model Groups](https://developer.samsung.com/SmartTV/develop/specifications/htv-model-groups.html?device=htv) for Smart Hospitality Display.

TV

HTV

#model group

Q2. Which platforms are Samsung Smart TVs distributed with?

2016 and later Samsung Smart TVs are distributed with and can run Tizen applications only.

2015 models are distributed with Tizen applications, but for backward compatibility, can run Samsung Legacy Platform applications.

2010 to 2014 models are distributed with and can run Samsung Legacy Platform applications only.

TV

HTV

#platform

Q3. Which media formats are supported?

For detailed information on the supported music, picture, and video formats and decoders, see [Media Specifications](../6-ozellikler/media-specifications.md).

TV

HTV

#media specifications

#media format

Q4. Which TV models support the Samsung Product API?

The [Samsung Product API](../5-uygulama-gelistirme/samsung-product-api-references.md) is supported on 2012 and later Samsung Smart TV models.
For hospitality display, see [Samsung Product API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references-htv.html?device=htv).

TV

HTV

#samsung product api

Q5. Which TV models support multitasking?

All Samsung TVs since 2015 support [multitasking](../5-uygulama-gelistirme/multitasking.md), except the "15TV_STANDARD2" model group. Multitasking is also supported on the TV emulator since Tizen TV Extension 2.1.2.

TV

HTV

#multitasking support

Q6. Which TV models support high dynamic range (HDR) video?

Not all Samsung TVs support HDR video. To determine whether the TV supports HDR content, use the `isHdrTvSupport()` method of the [AVInfo API](../5-uygulama-gelistirme/avinfo-api.md).

TV

HTV

#hdr

Q7. Which features are supported by the Web engine?

For information on the supported Web engine features, see [Web Engine Specifications](../6-ozellikler/web-engine-specifications.md).

TV

HTV

#web engine

Q8. Do Samsung TVs support ES6 JavaScript?

Samsung TVs partially support ES6 JavaScript. For a list of supported ES6 features, see [Web Engine Specifications](../6-ozellikler/web-engine-specifications.md).

TV

HTV

#javascript

#es6

Q9. Why do some Web engine features not work properly on specific TV models?

Make sure the Web engine used by the TV supports the feature. For information on the TV Web engine version and the supported features, see [Web Engine Specifications](../6-ozellikler/web-engine-specifications.md).

TV

HTV

#web engine

Q10. Which Samsung TVs support PlayReady and Widevine?

Support for PlayReady and Widevine depends on the TV model year. For information on the supported versions, see [MSE/ESE](../6-ozellikler/media-specifications.md).

TV

HTV

#playready

#widevine

Q11. Which PlayReady DRM versions are supported?

The PlayReady DRM support depends on the TV model year:

- 2012 to 2013 models support PlayReady 1.2
- 2014 to 2017 models support PlayReady 2.5
- 2018 and later models support PlayReady 3.3

For more information, see [MSE/ESE](../6-ozellikler/media-specifications.md).

TV

HTV

#playready

#drm

Q12. Is Widevine Modular DRM supported?

Widevine Modular is supported since 2017 TV models. For 2016 and older models, use Widevine Classic.

TV

HTV

#widevine modular

#drm

Q13. Can I specify a minimum required platform version for my application?

In the "config.xml" file, define the minimum required platform version for your application in the `required_version` attribute of the `tizen:application` element. You must also specify the API version used for the application, by defining the value of the "'http://samsung.com/tv/metadata/devel.api.version" key within a `tizen:metadata` element.

If the API version is greater than the minimum required platform version, the application launches on devices using lower platform versions, but unsupported API features do not work.

TV

HTV

#config xml

#required platform version

Q14. Is the Web Speech API supported?

Since 2017 models, you can implement text-to-speech (TTS) functionality using the [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API). For information on supporting TTS in your application, see [Text to Speech](../5-uygulama-gelistirme/text-to-speech.md).

TV

HTV

#web speech api

#accessibility

Q15. Are ID3 tags supported?

Since 2016 TV models, ID3 tags containing timed meta data are supported for HTTP Live Streaming (HLS) media.

TV

HTV

#http live streaming

#id3 tag

Q16. Which subtitle formats are supported for Smooth Streaming?

When implementing Smooth Streaming, you can use TTML, DFXP, and SMPTE-TT internal subtitles or captions.

TV

HTV

#smooth streaming

#subtitle format

#ttml

#dfxp

#smpte tt

Q17. Is the RTMP streaming protocol supported?

Streaming over RTMP is supported on 2012 to 2014 TVs only. For information on the supported network protocols, see [General Specifications](../6-ozellikler/general-specifications.md).

TV

HTV

#rtmp

#streaming

#samsung legacy platform

#network protocol

Q18. Are unicast RTP streams supported?

Unicast streaming over RTP is not supported on TV. For information on the supported network protocols, see [General Specifications](../6-ozellikler/general-specifications.md).
However, RTP is supported on HTV. For information on this, see [Additional Media Specifications](https://developer.samsung.com/smarttv/develop/devices/b2btv/additional-media-specifications.html).

TV

HTV

#rtp

#streaming

#network protocol

Q19. Do Samsung Smart TVs support Scalable Vector Graphic (SVG) images?

No. Because SVG images are not supported, they can display incorrectly on Samsung TVs. Using JPG and PNG images is recommended.

TV

HTV

#scalable vector graphic

#image format

Q20. Can I customize the UI sound effects, such as when a button is clicked, in my application?

No. Customizing the UI sound effects is not supported on Samsung TVs.

TV

HTV

#ui sound effect

Q21. Can I use custom fonts in my application?

Since 2014 TV models, custom fonts are supported.

Custom Arabic fonts are not supported on 2013 and older TV models.

TV

HTV

#font

#arabic

Q22. Can I use "iframe" elements in my application?

You can use `iframe` elements in your application, but they can only display content. They do not support user interaction with the content, the [Tizen](../5-uygulama-gelistirme/tizen-web-device-api-references.md) or [Samsung Product](../5-uygulama-gelistirme/samsung-product-api-references.md) APIs for Smart TV. Neither [Samsung Product](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references-htv.html?device=htv) APIs for hospitality display.

When the user clicks an `iframe` element, the content opens in the Web browser. This behavior cannot be disabled.

TV

HTV

#iframe

Q23. Do Samsung Smart TVs support Java applications?

No, Samsung Smart TVs do not support Java applications.

TV

HTV

#java

Q24. Is Hybrid Broadcast Broadband TV (HbbTV) supported?

No, Samsung Smart TVs do not support HbbTV.

TV

HTV

#hbbtv

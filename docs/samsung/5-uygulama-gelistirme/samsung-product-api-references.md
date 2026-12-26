---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references.html
indirilme: 2026-12-26
---

# Samsung Product API References for Smart TV

The Samsung Product API extends the capabilities of your application beyond those provided by the Tizen TV Web Device API.

> To use Samsung Product API,
>
> ```
> <script type="text/javascript" src="$WEBAPIS/webapis/webapis.js"></script>
> ```
>
> should be loaded in "index.html".

The following APIs provide access to features specific to Smart TVs.

| API | Description | Since |
| --- | --- | --- |
| [WebApi](webapi-api.md) | You can access the basic definitions used in the Samsung Product API for Smart TVs. | 2.3 |
| [AdInfo](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/adinfo-api.html) | You can retrieve advertising identifier information. | 2.4 |
| [AppCommon](appcommon-api.md) | You can switch the screensaver on and off. | 2.3 |
| [ASFService](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/asfservice-api.html) | You can share media content between DLNA-certified devices by initializing and using the AllShare Framework. You can retrieve a list of discovered AllShare devices with a specified ID or information about media files and folders, such as the file extension and size, and content duration. | 2.3 |
| [AvInfo](avinfo-api.md) | You can retrieve information about the screen and audio modes of the TV. You can also set the widescreen mode. | 2.3 |
| [AVPlay](avplay-api.md) | You can implement audio and video playback. | 2.3 |
| [AVPlayStore](avplaystore-api.md) | You can implement audio and video playback. | 2.3 |
| [Billing](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/billing-api.html) | You can develop a billing system for your application, to allow users to make purchases within your application. | 2.4 |
| [Microphone](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/microphone-api.html) | You can manage a microphone connected to the TV. | 2.3 |
| [Network](network-api.md) | You can access information about the network connection and connection-related events. | 2.3 |
| [Pms](pms-api.md) | You can get your web application real-time memory usage, memory limit, and register a callback that fires when the memory usage exceeds the allowed limit. | 10.0 |
| [Preview](preview-api.md) | You can use Smart Hub Preview to show deep links to application content. | 2.3 |
| [ProductInfo](productinfo-api.md) | You can retrieve information about the TV, such as the device unique ID (DUID), and the model code. You can also retrieve and set system configuration parameters. | 2.3 |
| [Sso](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/sso-api.html) | You can access the single sign-on (SSO) features. | 2.3 |
| [SystemInfo](samsung-systeminfo-api.md) | You can get the system state and settings information. | 6.0 |
| [TvInfo](samsung-tvinfo-api.md) | You can manage the TV settings. | 2.3 |
| [VoiceInteraction](voiceinteraction-api.md) | You can use voice commands to control applications. | 6.0 |
| [WidgetData](widgetdata-api.md) | You can store data in the application secure storage. | 2.3 |
| [ObjectDetection](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/objectdetection-api.html) | You can input an image and get the object detection results about it. | 9.0 |
| [PoseEstimation](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/poseestimation-api.html) | You can input an image and get the pose estimation results about it. | 9.0 |

Table 1. Samsung Product APIs for Smart TV

**Note**:

- The `AppCommonKeyName` type definition of [AppCommon API](appcommon-api.md) is supported since 2.4, and the`"Ambient"` key is defined since Tizen 4.0.
- The `applyInvoice()`, `verifyInvoice()`, `cancelSubscription()`, `getProductsList()`, `getUserPurchaseList()`, `getVersion()` and `isServiceAvailable()`methods of the `BillingManager` interface of the [Billing API](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/billing-api.html) are supported since Tizen 4.0.
- The `read()`, `write()` and`remove()` methods of the `WidgetDataManager` interface of the [WidgetData API](widgetdata-api.md) are supported since Tizen 4.0.

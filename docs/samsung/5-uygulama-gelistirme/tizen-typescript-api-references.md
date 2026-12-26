---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/tizen-typescript-api-references.html
indirilme: 2026-12-26
---

# Tizen TypeScript API References

The Tizen TypeScript API supports extending both the Samsung product API and the Tizen Web Device API to TypeScript language.

The Tizen TypeScript API converts the JavaScript APIs of both the [Tizen Web Device API](tizen-web-device-api-references.md) and the [Samsung Product API](samsung-product-api-references.md) into TypeScript APIs. The Tizen TypeScript API is released via [npm](https://www.npmjs.com/). The CommonJS and TypeScript packages of each API are listed in the following table.

| Tizen API | CommonJS Package | TypeScript Package |
| --- | --- | --- |
| [Tizen Web Device API](tizen-web-device-api-references.md) | [tizen-common-web](https://www.npmjs.com/package/tizen-common-web) | [@types/tizen-common-web](https://www.npmjs.com/package/@types/tizen-common-web) |
| [Samsung Product API](samsung-product-api-references.md) | [tizen-tv-webapis](https://www.npmjs.com/package/tizen-tv-webapis) | [@types/tizen-tv-webapis](https://www.npmjs.com/package/@types/tizen-tv-webapis) |

Table 1. Npm Packages of Each Tizen API

## Package List

| Package | Description | NPM | Github |
| --- | --- | --- | --- |
| create-tizen-app | A cli tool for setting up Tizen web projects with<br>language, bundler, editors' extension and WITs | [npm](https://www.npmjs.com/package/@tizentv/create-tizen-app) | [github](https://github.com/Samsung/create-tizen-app) |
| tizen-common-web | A CommonJS API of the Tizen Web Device API | [npm](https://www.npmjs.com/search?q=tizen-common-web) | [github](https://github.com/Samsung/tizen-common-web) |
| @types/tizen-common-web | A TypeScript API of `tizen-common-web` | [npm](https://www.npmjs.com/package/@types/tizen-common-web) | [github](https://github.com/Samsung/DefinitelyTyped) |
| tizen-tv-webapis | A CommonJS API of the Samsung Product API | [npm](https://www.npmjs.com/package/tizen-tv-webapis) | [github](https://github.com/Samsung/tizen-tv-webapis) |
| @types/tizen-tv-webapis | A TypeScript API of `tizen-tv-webapis` | [npm](https://www.npmjs.com/package/@types/tizen-tv-webapis) | [github](https://github.com/Samsung/DefinitelyTyped) |

Table 2. TypeScript Package List

## Setting up Project

### create-tizen-app `recommend`

We have released the [create-tizen-app](https://www.npmjs.com/package/@tizentv/create-tizen-app) package, which is a wizard tool for helping to configure and make a Tizen web application. It is the best solution to create Tizen web applications easily if you are a developer who prefers CommonJS or TypeScript language. The package also supports using the Samsung TV Product API and the Tizen common API as CommonJS or TypeScript APIs.

create-tizen-app supports 4 options. Language (TypeScript/CommonJS), bundler ([Webpack](https://webpack.js.org/)/[Parcel](https://parceljs.org/)), extension for editor ([VSCode tizentv](https://marketplace.visualstudio.com/items?itemName=tizensdk.tizentv)/[Atom tizentv](https://atom.io/packages/atom-tizentv)) and [WITs](https://github.com/Samsung/Wits).

![create-tizen-app options list](../gorseller/a02065-create-tizen-app-option.png)

The create-tizen-app package also save you a lot of time when setting up a development environment. Let's see how it works!

![Run create-tizen-app](../gorseller/2c848f-create-tizen-app.gif)

### For TypeScript Developer

If you are familiar with TypeScript or want to build with TypeScript, then you need to install all the packages listed in table 1. Check out the [sample of tizen-tv-webapis](https://github.com/Samsung/tizen-tv-webapis/tree/master/samples/typescript) and the [sample of tizen-common-web](https://github.com/Samsung/tizen-common-web/tree/master/samples/typescript).

### For CommonJS Developer

If you are familiar with CommonJS (node developer), then you just need to install the CommonJS packages. Check out the [sample of tizen-common-web](https://github.com/Samsung/tizen-common-web/tree/master/samples/commonjs) and the [sample of tizen-tv-webapis](https://github.com/Samsung/tizen-tv-webapis/tree/master/samples/commonjs) for details.

## API

### Tizen Web Device API

**Note**: We have focused onto converting frequently used APIs. So some modules are not supported in TypeScript. However, if you need other [Tizen Web Device API](tizen-web-device-api-references.md), then [create a new issue on our github](https://github.com/Samsung/create-tizen-app/issues) about the request and we will review it.

| API | Description | Since |
| --- | --- | --- |
| [Application](application-api.md) | Access information about currently running<br>and installed applications, and control the applications. | 1.0 |
| [Content](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/content-api.html) | Discover multimedia content, such as<br>images, videos, and music, on the device. | 2.0 |
| [Filesystem](filesystem-api.md) | Access the files and directories<br>in the device file system. | 1.0 |
| [Package](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/package-api.html) | Install and uninstall packages, and retrieve information<br>about installed packages. | 2.1 |
| [Tizen](tizen-api.md) | Access basic definitions used in the Tizen Web Device API. | 1.0 |
| [TVAudioControl](tvaudiocontrol-api.md) | Control the TV audio. | 2.3 |
| [TVDisplayControl](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvdisplaycontrol-api.html) | Manage stereoscopic 3D effects for TV signals. | 2.3 |
| [TVInfo](tvinfo-api.md) | Get information about TV setting. | 2.4 |
| [TVInputDevice](tvinputdevice-api.md) | Handle key presses from input devices, such as a remote control. | 2.3 |
| [TVWindow](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvwindow-api.html) | Control TV windows, such as a PiP window. | 2.3 |
| [SystemInfo](systeminfo-api.md) | Retrieve information about device capabilities,<br>such as the display, network, and storage. | 1.0 |

Table 3. Supported TypeScript API of Tizen Web Device API

### Samsung Product API

We support TypeScript APIs of the entire [Samsung Product APIs](samsung-product-api-references.md). If you got any problems, please [report your issue to our repository](https://github.com/Samsung/tizen-tv-webapis/issues).

| API | Description | Since |
| --- | --- | --- |
| [WebAPI](webapi-api.md) | Access the basic definitions used<br>in the Samsung Product API for Smart TVs. | 2.3 |
| [AdInfo](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/adinfo-api.html) | Retrieve advertising identifier information. | 2.4 |
| [AppCommon](appcommon-api.md) | Switch the screensaver on and off. | 2.3 |
| [ASFService](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/asfservice-api.html) | Share media content between DLNA-certified<br>devices by initializing and using the AllShare Framework.<br>Retrieve a list of discovered AllShare devices with a Specified ID<br>or information about media files and folders,<br>such as the file extension and size, and content duration. | 2.3 |
| [AVInfo](avinfo-api.md) | Retrieve information about the screen and audio modes of the TV.<br>You can also set the widescreen mode. | 2.3 |
| [AVPlay](avplay-api.md) | Implement audio and video playback. | 2.3 |
| [Billing](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/billing-api.html) | Develop a billing system for your application,<br>to allow users to make purchases within your application. | 2.4 |
| [Microphone](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/microphone-api.html) | Manage a microphone connected to the TV. | 2.3 |
| [Network](network-api.md) | Access information about the network connection<br>and connection-related events. | 2.3 |
| [Preview](preview-api.md) | Use Smart Hub Preview to show deep links<br>to application content. | 2.3 |
| [ProductInfo](productinfo-api.md) | Retrieve information about the TV, such as the device unique ID (DUID),<br>and the model code. You can also retrieve and<br>set system configuration parameters. | 2.3 |
| [Sso](https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/sso-api.html) | Access the single sign-on (SSO) features. | 2.3 |
| [TvInfo](samsung-tvinfo-api.md) | Manage the TV settings. | 2.3 |
| [WidgetData](widgetdata-api.md) | Store data in the application secure storage. | 2.3 |

Table 4. Samsung TV Product APIs

### More Information

If you are unfamiliar with TypeScript, learn more at [What is TypeScript?](https://www.typescriptlang.org/).

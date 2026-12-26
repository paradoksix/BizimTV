---
kaynak: https://developer.samsung.com/smarttv/develop/guides/fundamentals/configuring-tv-applications.html
indirilme: 2026-12-26
---

# Configuring Web Applications

This topic describes Web application configuration, especially for privileges and features specific to Samsung TVs and other devices. Many privileges and features available for mobile and wearable Web applications are also available for TV Web applications.

---

### Related Info

- [Configuring Applications](https://developer.tizen.org/development/tizen-studio/web-tools/configuring-your-app/configuration-editor)
- [Security and API Privileges](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges)
- [Setting Project Properties](https://developer.tizen.org/development/training/web-application/application-development-process/setting-project-properties)

---

All Tizen Web application projects must have a "config.xml" file in the project root directory. The configuration file is composed of XML elements, including the `<widget>` element as its root. The configuration information is used when you install or run the Tizen Web application.

The "config.xml" file contains the following information:

- Application ID:
  The Samsung TV SDK automatically creates an application ID, which uniquely identifies the application within the package.

  ```
  <tizen:application id="{Package}.{Project Name}" ... />
  ```
- Application version:
  The application version format is "x.y.z".

  ```
  <widget … version="{0-255}.{0-255}.{0-65535}" ... />
  ```
- Application icon:
  File path for the launcher icon.

  ```
  <icon src="Icon Path" />
  ```
- HTML content:
  File path for the start-up file of the Web application. By default, it is the "index.html" file in the root directory.

  ```
  <content src="HTML Path" />
  ```
- Privileges:
  Tizen and Samsung Product APIs that handle platform and user-sensitive data require privileges that must be declared before the APIs can be used.

  ```
  <tizen:privilege name="http://tizen.org/privilege/{Privilege Name}" />
  <tizen:privilege name="http://developer.samsung.com/privilege/{Privilege Name}" />
  ```
- Network access policy:
  According to the W3C Access Requests Policy (WARP), you cannot access network resources by default. For more information, see [Defining External Access Policies in the Policy Tab](https://developer.tizen.org/development/training/web-application/application-development-process/setting-project-properties#policy).
- Meta data features:
  Some features, such as prelaunching, are implemented by adding values to the `<tizen:metadata>` element.
- Mouse support:
  Interaction with the application using a mouse, is enabled by default. If you want to disable it for your application, add the following key and value to the `<tizen:setting>` element in the "config.xml" file:

  ```
  <tizen:setting pointing-device-support="disable" />
  ```

In the Tizen Studio, you can edit the configuration file in 2 ways:

- Web Configuration Editor:
  You can easily set the project configuration (manifest) using a form editor, even if you have no experience in developing a Tizen Web application project.
- Configuration source editor:
  If you are fluent in the configuration file XML structure, you can modify the XML structure directly through the configuration source editor.

For more information, see [Configuring Applications](https://developer.tizen.org/development/tizen-studio/web-tools/configuring-your-app/configuration-editor) and [Setting Project Properties](https://developer.tizen.org/development/training/web-application/application-development-process/setting-project-properties).

## Privileges

To use security-sensitive APIs, you must declare the required privileges by adding key-value pairs to the `<tizen:privilege>` element and sign your application with a certificate for the appropriate privilege level. You can add privileges to the "config.xml" file using the "Privileges" tab of the Configuration Editor in the Tizen Studio.

![Figure 1. Adding privileges](../gorseller/ca42ec-tizen-api-privileges.png)

### Tizen Web Device API Privileges

The following table lists the privileged Tizen APIs specific to Smart TVs and other devices commonly in brief.

For more information on Tizen API privileges, see [Security and API Privileges](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges).

| Privilege | Level | Related API |
| --- | --- | --- |
| `http://tizen.org/privilege/tv.audio` | Public | [TVAudioControl API](https://developer.samsung.com/SmartTV/develop/api-references/tizen-web-device-api-references/tvaudiocontrol-api.html) |
| `http://tizen.org/privilege/tv.display` | Public | [TVDisplayControl API](https://developer.samsung.com/SmartTV/develop/api-references/tizen-web-device-api-references/tvdisplaycontrol-api.html) |
| `http://tizen.org/privilege/tv.inputdevice` | Public | [TVInputDevice API](tvinputdevice-api.md) |
| `http://tizen.org/privilege/tv.window` | Public | [TVWindow API](https://developer.samsung.com/SmartTV/develop/api-references/tizen-web-device-api-references/tvwindow-api.html) |

Table 1. Tizen Web Device API privileges

**Important**: `http://tizen.org/privilege/tv.audio` public level privilege has been deprecated since Tizen 5.0.

### Samsung Product API Privileges

The following table lists the privileged Samsung Product APIs in brief.

For more information on Samsung Product API privileges supported on Samsung TV, see [API Reference](https://developer.samsung.com/smarttv/develop/api-references/overview.html).

| Privilege | Level | Related API |
| --- | --- | --- |
| `http://developer.samsung.com/privilege/allshare` | Public | [ASFService API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/asfservice-api.html) |
| `http://developer.samsung.com/privilege/drmplay` | Public | [AVPlay API](avplay-api.md) |
| `http://developer.samsung.com/privilege/network.public` | Public | [Network API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/network-api.html) |
| `http://developer.samsung.com/privilege/productinfo` | Public | [ProductInfo API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/productinfo-api.html) |
| `http://developer.samsung.com/privilege/tvinfo` | Public | [TvInfo API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/tvinfo-api.html) |
| `http://developer.samsung.com/privilege/widgetdata` | Public | [WidgetData API](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references/widgetdata-api.html) |

Table 2. Samsung Product API privileges

### W3C/HTML5 API Privileges

The following table lists the privileges, you must declare when using W3C/HTML5 APIs in Web applications running on Smart TVs and other devices.

For more information, see [W3C/HTML5 API Reference](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html).

| Privilege | Level | Related API |
| --- | --- | --- |
| `http://tizen.org/privilege/mediacapture` | Public | [getUserMedia API (Partial)](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html#Media) |
| `http://tizen.org/privilege/unlimitedstorage` | Public | [File API: Directories and System](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html#Storage)<br>[File API: Writer (Partial)](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html#Storage)<br>[Indexed Database API (Partial)](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html#Storage)<br>[Web SQL Database](https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html#Storage) |

Table 3. W3C/HTML API privileges

## Meta Data

Some features are implemented by adding key-value pairs to the `<tizen:metadata>` element. You can add meta data in the "Tizen" tab of the Configuration Editor in the Tizen Studio.

![Figure 2. Adding meta data](../gorseller/803cf1-meta-data-for-samsung-tv.png)

The following table lists the meta data keys available for Smart TVs and other devices.

| Key | Value<br>(default in bold) | Since | Description |
| --- | --- | --- | --- |
| `http://samsung.com/tv/metadata/prelaunch.support` | “**true**”<br>“false” | Tizen 2.3 (2015) | Enable or disable [prelaunching](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/prelaunching-applications.html).<br>The default value is “false” for 2015 models. |
| `http://samsung.com/tv/metadata/use.network` | “**true**”<br>“false” | Tizen 2.3 (2015) | Enable or disable checking the network connection when the application is launched. |
| `http://samsung.com/tv/metadata/auto.update` | “**true**”<br>“false” | Tizen 2.3 (2015) | Enable or disable automatically updating the application during regularly-scheduled updates. |
| `http://samsung.com/tv/metadata/force.update` | “true”<br>“**false**” | Tizen 2.3 ~ 2.4<br>(2015 ~ 2016) | Enable or disable automatically updating the application outside regularly-scheduled updates. |
| `http://samsung.com/tv/metadata/use.preview` | JSON file path | Tizen 2.4 (2016) | Content for [Smart Hub Preview](https://developer.samsung.com/SmartTV/develop/guides/smart-hub-preview/smart-hub-preview.html). |
| `http://samsung.com/tv/metadata/gamepad` | Gamepad model name | Tizen 2.4 (2016) | Require a specific [gamepad](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/gamepad.html) model to be connected. |
| `http://samsung.com/tv/metadata/use.voiceguide` | “**true**”<br>“false” | Tizen 2.4 (2016) | Enable or disable voice guide for the application, if the user has enabled it in the TV settings. |

Table 4. Meta data

**Note**: Prelaunching and Smart Hub Preview are supported for Smart TV and hospitality display, not for signage display.

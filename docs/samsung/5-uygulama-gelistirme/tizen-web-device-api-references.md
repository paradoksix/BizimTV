---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references.html
indirilme: 2026-12-26
---

# Tizen TV Web Device API Reference

The Tizen Web Device API, based on JavaScript, provides you advanced access to the device's platform capabilities.

You can develop rich Web applications using the Tizen Web Device APIs. You can, for example, control the application life-cycle, manage your schedules, exchange data, or make payments using NFC.

The APIs listed in this category are created by the Tizen platform to expose device capabilities to Web Applications.

> **Warning** Some APIs, such as [TVAudioControl API](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvaudiocontrol), may not run on a device whose TV model group does not support muting or TV channel source.

## Base

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Archive](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/archive) | This API provides interfaces and methods to create an archive file as well as various other kinds of manipulation (e.g. extract files, add a file to an archive file). | 2.3 | Mandatory | Yes |
| [Filesystem](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/filesystem) | This API provides access to the file system of a device. This API might be obsolete in the future when W3C File APIs are extended to access system-sensitive files by Web applications. | 1.0 | Mandatory | Yes |
| [Tizen](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tizen) | The base object for accessing the Tizen Web Device API. | 1.0 | Mandatory | Yes |

Table 1. Base APIs

## Account

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Account](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/account) | This API provides interfaces and methods for managing accounts (e.g. create an account, change the account information). | 5.0 | Optional | Yes |

Table 2. Account APIs

## Application Framework

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Alarm](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/alarm) | This API provides functionality for setting and unsetting alarms. | 1.0 | Mandatory | Yes |
| [Application](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/application) | This API provides information about running and installed applications and controls them. | 1.0 | Mandatory | Yes |
| [Data Control](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/datacontrol) | This API provides interfaces and methods for accessing specific data exported by other applications. | 2.4 | Mandatory | Yes |
| [Message Port](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/messageport) | This API provides the functionality for communication with other applications. | 2.1 | Mandatory | Yes |
| [Package](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/package) | This API provides information install/uninstall package and get information about installed packages. | 2.1 | Mandatory | Yes |

Table 3. Application Framework APIs

## Content

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Content](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/content) | This API provides functionality to discover multimedia content (such as images, videos or music). | 2.0 | Mandatory | Yes |
| [Download](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/download) | This API provides interfaces and methods for downloading remote objects by HTTP request. | 2.0 | Optional | Yes |

Table 4. Content APIs

## Machine Learning

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Machine Learning](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/ml) | This API provides functions for Machine Learning features that help you to handle Neural Network Frameworks. | 6.5 | Mandatory | Yes |
| [Single](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/ml_single) | This API provides functionality for a simple usage scenario of neural network models. | 6.5 | Mandatory | Yes |
| [Pipeline](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/ml_pipeline) | This API provides functionality for managing machine learning inference pipelines. | 6.5 | Mandatory | Yes |
| [Trainer](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/ml_trainer) | This API provides functionality for creating, controlling, and training a machine learning model. | 7.0 | Mandatory | Yes |

Table 5. Machine Learning APIs

## Messaging

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Push](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/push) | This API provides the functionality for receiving push notifications. | 3.0 | Optional | Yes |

Table 6. Messaging APIs

## Multimedia

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Exif](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/exif) | This API provides interfaces and methods for manipulating Exif data from JPEG file. | 2.3 | Mandatory | Yes |
| [Media Controller](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/mediacontroller) | This API provides functions for communication between the media controller server and the media controller client. | 5.0 | Optional | Yes |
| [Metadata](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/metadata) | This API provides interfaces and methods for extracting metadata information from a media file. | 6.0 | Mandatory | Yes |

Table 7. Multimedia APIs

## Network

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Bluetooth](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/bluetooth) | This API enables control over Bluetooth. | 6.0 | Optional | No |

Table 8. Network APIs

## Security

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Keymanager](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/keymanager) | This API provides interfaces and methods for a secure repository for storing, retrieving and removing the sensitive data of users and their applications. | 2.4 | Mandatory | Yes |

Table 9. Security APIs

## System

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [System Information](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/systeminfo) | This API provides information about the device's display, network, storage and other capabilities.<br>[Getting Device Capabilities Using SystemInfo API](getting-device-capabilities-using-systeminfo-api.md) | 1.0 | Mandatory | Yes |
| [Time](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/time) | This API exposes information about date, time and time zones. | 1.0 | Mandatory | Yes |
| [Web Setting](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/websetting) | This API manages the setting states of the web view in web applications. | 2.2 | Mandatory | Yes |

Table 10. System APIs

## UIX

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [Voice Control](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/voicecontrol) | This API provides functions for users to set voice commands and to control the web application through their voices. | 4.0 | Mandatory | Yes |

Table 11. UIX APIs

## TV Controls

| API | Description | Version (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- |
| [TV Audio Control](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvaudiocontrol) | This API provides interfaces and methods for control of TV audio. | 2.3 | Optional | No |
| [TV Display Control](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvdisplaycontrol) | This API provides interfaces and methods to get information about the effects of stereoscopy (3D mode). | 2.3 | Optional | No |
| [TV Information](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvinfo) | This API provides interfaces and methods to get information about the TV settings. | 2.4 | Optional | No |
| [TV Input Device](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvinputdevice) | This API allows to receive the key events generated from an input device. For example, when a user presses a key of the TV remote control. | 2.3 | Optional | Yes |
| [TV Window](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvwindow) | This API provides interfaces and methods to control the TV Window. For example, the main window and PIP window. | 2.3 | Optional | No |

Table 12. TV Controls APIs

## Deprecated API

| API | Description | Version (Since) | Deprecated (Since) | TV | Supported on Emulator |
| --- | --- | --- | --- | --- | --- |
| [Iotcon](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/iotcon) | This API provides functions for IoT (Internet of Things) connectivity. | 3.0 | 10.0 | Optional | Yes |
| [LibTeec](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/libteec) | This API provides interfaces and methods for a TrustZone. | 4.0 | 6.5 | Mandatory | Yes |

Table 13. Deprecated APIs

> **Note**
>
> - The [TvInfo API](samsung-tvinfo-api.md) of Samsung Product APIs is more detailed than the [TVInfo API](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/tvinfo) of Tizen Web Device APIs. When getting information about TV setting, refer to the Samsung Product API, [TvInfo API](samsung-tvinfo-api.md).
> - Samsung display devices like TV and hospitality display do not support the [Push API](https://samsungtizenos.com/docs/application/web/api/10.0.0/tv/device_api/tv/tizen/push) of Messaging category among Tizen Web Device APIs for TV Profile.

Except as noted, this content - excluding the Code Examples - is licensed under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/%33.0/legalcode) and all of the Code Examples contained herein are licensed under [BSD-3-Clause](https://www.tizen.org/bsd-3-clause-license).
For details, see the [Content License](https://www.tizen.org/content-license).

Copyright © 2024 SAMSUNG. All rights reserved.

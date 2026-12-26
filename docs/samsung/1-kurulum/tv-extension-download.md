---
kaynak: https://developer.samsung.com/smarttv/develop/tools/tv-extension/download.html
indirilme: 2026-12-26
---

# Download

The TV extension for Tizen Studio enables you to create applications for Samsung TVs.

## TV Extension Image 10.0.0 Download

TV Extension Image 10.0.0 NewFebruary 26, 2026

> Windows 64bit
>
> *(1.1GB)* *February 26, 2026*
>
> [İndir: Windows 64bit](https://developer.samsung.com/SmartTV/file/e53658a7-4678-4d20-b6e8-6ea7127fdf66)
>
> Ubuntu 64bit
>
> *(1.2GB)* *February 26, 2026*
>
> [İndir: Ubuntu 64bit](https://developer.samsung.com/SmartTV/file/1043260a-ce5c-4a9f-ab2e-4f7105fc3535)
>
> macOS 64bit
>
> *(1.1GB)* *February 26, 2026*
>
> [İndir: macOS 64bit](https://developer.samsung.com/SmartTV/file/6b4807e1-e5c5-4d99-a357-48acc9c825ea)

## Release Note

### New and Changed Features

#### TV Extension 10.0 Emulator

- Update "10.0 Emulator TV Platform"
- 64-bit image supported and 32-image deprecated
- Chromiun upgrade to M130
- Apply .NET 8 / TizenFX TV API 12.12.0

#### Tizen Studio IDE

- TV Extension IDE Supported for Tizen TV SDK 10.0.0
- web-add-ons package updated for Tizen 10.0 TV template
- Add License TV 6 new ODM Vendors:
  - WESTWAY
  - MTC
  - GAE
  - AYONZ
  - EL ARABY
  - PANDA
- Removed TDSYSTEMS in ODM Vendors

#### TV Simulator

- New added webapi in Tizen10.0
  - ObjectDetection module
    - **APIs**: Roi / OutputInfo / getVersion / create / init / run / runWithBuffer / deinit / destroy
  - Poseestimation module
    - **APIs**: PoseEstimationKeypoints / getVersion / create / init / run / runWithBuffer / deinit / destroy
  - Voiceinteraction module
    - **APIs**: VoiceSearchTerm / VoiceInteractionContentContext / getVersion / setCallback / listen / getDataFromSearchTerm / buildCollectionDeeplinkData / buildCollectionShowData / buildVoiceInteractionContentContextItem / buildVoiceInteractionContentContextResponse
  - ProductInfo module
    - **APIs**: getLicensedBrand
- Upgraded webapi in Tizen10.0
  - TVInfo module
    - **API**: getVersion
  - SSO module
    - **API**: getVersion

### Fixed Bugs

#### Emulator

- No UI show out for Tizen TV Emulator on Win11
- Booting takes longer time on 64 bit image than previous 32 bit image
- Factory app cannot be launched on TV Emulator
- Emulator shutdown abnormally by mouse click event

### Limitations

#### Install

- Java error does not occur only when installed as "home" directory/folder (default folder) during Tizen Studio installation in Mac.
  (Next version will be modified)

#### TV Emulator

- 4K video playback is not supported.
- DRM (Digital Rights Management) is not supported.
- Seeking from a second video does not work before the first video is completed.

### Known Issues

- The application "Lock/Unlock" feature is not functional in the TV emulator.
- The following Samsung Product Web APIs are not supported by the emulator:

  - `getTunerEpop()` method of the ProductInfo API
  - `getDolbyDigitalCompMode()` method of the AvInfo API
  - Billing API
  - SSO API
- The following TizenFX TV APIs are not supported by the emulator:

  - Tizen.TV.Accessory
  - Tizen.TV.Multimedia
  - Tizen.TV.Service.Billing
  - Tizen.TV.Service.Sso
- There can be sound distortion when testing the text-to-speech (TTS) features with the emulator.
- If you use a MacBook Pro which has both Intel HD and NVIDIA® GPUs,the emulator can be unexpectedly terminated when you execute the emulator with "OpenGL ES Ver" set to "v1.1 & v2.0". Check the emulator configuration in the Emulator Manager, and on the "General" tab in the "Emulator Configuration" window, set "OpenGL ES Ver" to "v2.0 & v3.0".
- Sometimes web simulator gets stopped when running web apps with videos.
  (This issue occurs only in Windows )
- Stopping profiling session from Visual Studio Tools for Tizen gets stuck with OpenTK Sample app.
- Terminating OpenTK Sample app launched by the memory profiling feature in Visual Studio
  Tools for Tizen is not available.
- Unit Test (IDE > Run > Run As > Tizen Web Unit Test Application) is not supported.
- Search at Apps is not working in emulator.

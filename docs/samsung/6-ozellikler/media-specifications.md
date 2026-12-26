---
kaynak: https://developer.samsung.com/smarttv/develop/specifications/media-specifications.html
indirilme: 2026-12-26
---

# Media Specifications

Samsung devices have rich media playback capabilities, including support for various media extensions, using the available audio and video decoders. This topic describes the media formats supported by Samsung Smart devices, and the limitations on their support.

## Music

The following table lists the supported audio formats.

| File Extension | Format | Codec | Limitations |
| --- | --- | --- | --- |
| *.mp3 | MPEG | MPEG-1 Audio Layer III | - |
| *.m4a<br>*.mpa<br>*.aac | MPEG-4 | AAC | - |
| *.flac | FLAC | FLAC | - |
| *.ogg | OGG | Vorbis | - |
| *.wma | WMA | WMA | • Up to WMA 10 Pro 5.1 channel supported<br>• WMA lossless audio not supported<br>• M2 profile supported |
| *.wav | WAV | WAV | - |
| *.mid<br>*.midi | MIDI | MIDI | • Type 0 and Type 1 supported<br>• USB mode supported<br>• SeekOnly not supported |
| *.ape | APE | APE | - |
| *.aif<br>*.aiff | AIFF | AIFF | - |
| *.m4a | ALAC | ALAC | - |

Table 1. Music specifications

**Note**: The WMA codec is no longer supported on the 24TV_BASIC4, 2025 and later device models.
TV: The RA (RealAudio) codec and RMVB (RealMedia Variable Bitrate) format are no longer supported on the 2026 and later device models.
HTV: The RA (RealAudio) codec and RMVB (RealMedia Variable Bitrate) format are no longer supported on the Tizen 10.0 and later device models.
Signage: The RA (RealAudio) codec and RMVB (RealMedia Variable Bitrate) format are no longer supported on the Tizen 10.0 and later device models.

## Picture

The following table lists the supported image formats.

| File Extension | Format | Resolution | Limitations |
| --- | --- | --- | --- |
| *.jpg<br>*.jpeg | JPEG | 16320x12240<br>(Since Tizen 7.0) | - |
| *.jpg<br>*.jpeg | JPEG | 15360x9024<br>(Tizen 4.0 ~ Tizen 6.5) | - |
| *.jpg<br>*.jpeg | JPEG | 15360x8640<br>(Up to Tizen 3.0) | - |
| *.png | PNG | 4096x4096 | - |
| *.bmp | BMP | 4096x4096 | - |
| *.mpo | MPO | 15360x8640 | • The MPO format is partially supported. |
| *.heic | HEIF (Since Tizen 6.0) | 16320x12240<br>(Since Tizen 7.0) | • HEIF supports only a single, grid-type image with a minimum resolution of at least 512 pixels in width or height. |
| *.heic | HEIF (Since Tizen 6.0) | 12000x9000<br>(Tizen 6.0 ~ Tizen 6.5) | • HEIF supports only a single, grid-type image with a minimum resolution of at least 512 pixels in width or height. |

Table 2. Picture specifications

**Note**: The ".heic" file extension (HEIC format) is supported since 2021 device models running Tizen 6.0.

## Video

The suppoted video formats vary by device type, model year, and model group:

- [Smart TV video specifications](https://developer.samsung.com/smarttv/develop/specifications/media-specifications/2023-tv-video-specifications.html?device=tv)
- [Hospitality display video specifications](https://developer.samsung.com/smarttv/develop/specifications/media-specifications/htv-video-specifications.html?device=htv)
- [Signage video specifications](https://developer.samsung.com/smarttv/develop/specifications/media-specifications/signage-video-specifications.html?device=signage)

## MSE/EME Specifications

Samsung devices support the W3C Media Source Extensions™ (MSE) and Encrypted Media Extensions (EME) specifications. For detailed information about MSE and EME, see the W3C specification documents:

- [W3C Media Source Extensions™ (MSE)](https://www.w3.org/TR/media-source-2/)
- [W3C Encrypted Media Extensions](https://www.w3.org/TR/encrypted-media/)

The following table lists the supported W3C MSE and EME specification versions. These extensions allow you to use JavaScript to generate media streams for playback, and play DRM-enabled content without any third-party plugins.

| Platform | MSE |  | EME | DRM |  |
| --- | --- | --- | --- | --- | --- |
| Platform | MSE |  | EME | PlayReady | Widevine Modular |
| **Tizen 10.0<br>(2026)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.5 (SL3000)<br>v2.5 (SL2000) | v18.5 |
| **Tizen 9.0<br>(2025)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.5 (SL3000)<br>v2.5 (SL2000) | v18.1 |
| **Tizen 8.0<br>(2024)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.5 (SL3000)<br>v2.5 (SL2000) | v17.1 |
| **Tizen 7.0<br>(2023)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.5 (SL3000)<br>v2.5 (SL2000) | v17.1 |
| **Tizen 6.5<br>(2022)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.4 (SL3000)<br>v2.5 (SL2000) | v16.4 |
| **Tizen 6.0<br>(2021)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.2 (SL3000)<br>v2.5 (SL2000) | v16.3 |
| **Tizen 5.5<br>(2020)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v4.2 (SL3000)<br>v2.5 (SL2000) | v15.2 |
| **Tizen 5.0<br>(2019)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Recommendation 17-Nov-2016](https://www.w3.org/TR/2016/REC-media-source-20161117//) | [W3C Recommendation 18-Sept-2017](https://www.w3.org/TR/2017/REC-encrypted-media-20170918/) | v3.3 (SL3000)<br>v2.5 (SL2000) | v14.1 |
| **Tizen 4.0<br>(2018)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Candidate Recommendation 05-Jul-2016](https://www.w3.org/TR/2016/CR-media-source-20160705/) | [W3C Candidate Recommendation 05-Jul-2016](https://www.w3.org/TR/2016/CR-encrypted-media-20160705/) | v3.3 (SL3000)<br>v2.5 (SL2000) | v3.2 |
| **Tizen 3.0<br>(2017)** | WebM (VP9/4K/60fps/80Mbps) | [W3C Candidate Recommendation 12-Nov-2015](https://www.w3.org/TR/2015/CR-media-source-20151112/) | [W3C Workig Draft 04-Feb-2016](https://www.w3.org/TR/2016/WD-encrypted-media-20160204/) | v2.5 (SL2000) | v2.08 |
| **Tizen 2.4<br>(2016)** | WebM (VP9/4K/60fps/60Mbps) | [W3C Editor's Draft 10-Dec-2013](https://rawgit.com/w3c/media-source/cfd442a/media-source.html) | 0.1b | v2.5 (SL2000) | v2.08 |
| **Tizen 2.3<br>(2015)** | WebM (VP9/4K/60fps/20Mbps) | [W3C Editor's Draft 10-Dec-2013](https://rawgit.com/w3c/media-source/cfd442a/media-source.html) | 0.1b | v2.5 (SL2000) | v2.08 |

Table 3. MSE and EME supported specifications

**Note**:

- Samsung supports Widevine Modular since Tizen 2.4.
- The W3C EME 0.1b draft specification was unpublished from the W3C web site. Refer to the [W3C First Public Working Draft 10 May 2013](https://www.w3.org/TR/2013/WD-encrypted-media-20130510/) instead.
- H.264 codec supports up to FHD (1920x1080) resolution.

---
kaynak: https://developer.samsung.com/smarttv/develop/specifications/general-specifications.html
indirilme: 2026-12-26
---

# General Specifications

Samsung devices support a Web-based application engine and rich media playback capabilities.

The following tables define the Web platform environment and the media formats supported by various Samsung device models and the TV emulator.

## General Features

| Feature |  | 2026 | 2025 | 2024 | 2023 | 2022 | 2021 | 2020 | 2019 | 2018 | 2017 | 2016 | 2015 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Operating System** |  | Tizen 10.0 | Tizen 9.0 | Tizen 8.0 | Tizen 7.0 | Tizen 6.5 | Tizen 6.0 | Tizen 5.5 | Tizen 5.0 | Tizen 4.0 | Tizen 3.0 | Tizen 2.4 | Tizen 2.3 |
| **Resolution** | **Application** | 1920x1080 (All models) |  |  |  |  |  |  |  |  |  |  |  |
| **Resolution** | **Video** | 7680x4320 (8K UHD models)<br>3840x2160 (4K UHD models)<br>1920x1080 (2015 FHD models) |  |  |  |  |  |  |  |  |  |  |  |

Table 1. General features

**Operating System Upgrade**:

- Samsung Smart TV from the 2023 lineup onwards will support OS Upgrade.
  This means that the General Features are not fixed and can be changed every year.
- For example, if an OS upgrade firmware is installed on a 2023 (Tizen 7.0) model,
  it can be installed as a Tizen 8.0 or later model firmware.

**Important**: For TV products, GCC 9.2.0 was used until the 2025 model, but GCC 14.2.0 was adopted from the 2026 model.
If you have binaries or libraries compiled with GCC 9.2.0, they must be rebuilt with GCC 14.2.0 for the 2026 product
to ensure proper functionality, as compatibility is not guaranteed otherwise.

## Platform Features

The following table define the detailed specifications according to Tizen platform version and year.

| Type | Feature |  | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | TV Extension<br>9.0 Emulator | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Web Engine** | **HTML** |  | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 | HTML5 |
| **Web Engine** | **DOM** |  | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 | DOM3 |
| **Web Engine** | **CSS** |  | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 | CSS3 |
| **Web Engine** | **JavaScript** |  | V8 | V8 | JSC | V8 | V8 | V8 | V8 | V8 | V8 | V8 | V8 | V8 | JSC |
| **Network Protocol** | **HTTP** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Network Protocol** | **HTTPS** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Network Protocol** | **WSS** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Tizen .NET** | **Initial** | **Framework** | .NET 8.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | v2.1 | v2.1 | v2.1 | v2.1 | v2.0 | v2.0 | Not supported |  |  |
| **Tizen .NET** | **Initial** | **TizenFX** | 13 | 12 | 12 | 11 | 10 | 9 | 8 | 6 | 5 | 4 | Not supported |  |  |
| **Tizen .NET** | **OS Upgrade** | **Framework** | .NET 8.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | net6.0<br>netstandard2.1 | v2.1 | v2.1 | v2.1 | v2.1 | v2.0 | v2.0 | Not supported |  |  |
| **Tizen .NET** | **OS Upgrade** | **TizenFX** | 13 | 12 | 12 | 11 | 10 | 9 | 8 | 6 | 5 | 4 | Not supported |  |  |

Table 2. Platform features

**Note**: Tizen .NET is supported since Tizen 4.0 for Smart TV.

The following table defines the player specific features supported by Samsung devices.

**Important**:

- PlayReady DRM is now deprecated from Tizen TV and no longer recommended for new models.

- Widevine Classic has been deprecated by Google. It is no longer supported on Samsung TVs due to maintenance issues since Tizen 4.0.
- Verimatrix Web Client will no longer be supported on Samsung TVs released from 2023 onwards. In addition, starting from 2023, no Verimatrix Web Client technical support will be provided for any TV models.

| Type | Feature |  | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) | TV Extension 9.0 Emulator |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DRM** | **Widevine** | **Modular(L1)** | v18.5 | v18.1 | v17.1 | v17.1 | v16.4 | v16.3 | v16.3 | v14.1 | v3.2 | v2.08 | v2.08 | No | No |  |
| **DRM** | **Widevine** | **Classic** | No | No | No | No | No | No | No | No | No | Yes | Yes | Yes | No |  |
| **DRM** | **PlayReady** |  | v2.5 (SL2000)<br>v4.5 (SL3000) | v2.5 (SL2000)<br>v4.5 (SL3000) | v2.5 (SL2000)<br>v4.5 (SL3000) | v2.5 (SL2000)<br>v4.5 (SL3000) | v2.5 (SL2000)<br>v4.4 (SL3000) | v2.5 (SL2000)<br>v4.2 (SL3000) | v2.5 (SL2000)<br>v4.2 (SL3000) | v2.5 (SL2000)<br>v3.3 (SL3000) | v2.5 (SL2000)<br>v3.3 (SL3000) | v2.5 (SL2000) | v2.5 (SL2000) | v2.5 (SL2000) | No |  |
| **DRM** | **ClearKey** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |  |
| **DRM** | **Verimatrix** | **Web Client** | No | No | No | No | v4.1 | v4.1 | v4.1 | v4.1 | v4.1 | v4.1 | v3.6 | v3.6 | No |  |
| **DRM** | **AES** | **AES-128** | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **DRM** | **AES** | **SAMPLE-AES** | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | Yes |  |
| **Streaming Engine** | **MPEG-DASH<br>(XML metadata)**<br>※ See [MPEG-DASH Attributes Support](#MPEG-DASH-Attributes-Support) |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **Streaming Engine** | **Smooth Streaming** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **Streaming Engine** | **HLS<br>(M3U8 metadata)**<br>※ See [HLS Tag Support](#HLS-Tag-Support) |  | v10 | v10 | v10 | v7 | v7 | v7 | v7 | v7 | v7 | v7 | v7 | v3 | v10 |  |
| **Subtitles** | **SAMI (UTF-8)** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **Subtitles** | **SubRip** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **Subtitles** | **SMPTE-TT** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| **Subtitles** | **WebVTT (out-of-band)** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | Yes |  |
| **Subtitles** | **Closed Caption** |  | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |

Table 3. Multimedia player features

**Note**:

- TTML and DFXP subtitles are only supported for Smooth Streaming.
- For HLS streaming, the WebVTT (out-of-band) subtitle format is recommended.
- For MPEG-DASH and Smooth Streaming, the SMPTE-TT(text) subtitle format is recommended.

## Streaming Feature Support

The following table defines streaming features supported in detail.

| Streaming Engine | Container | DRM |  |  |  |  | Feature |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Streaming Engine | Container | PlayReady | Widevine Modular(L1) | ClearKey | AES-128 | SAMPLE-AES<br>(Since Tizen 3.0) | Verimatrix Web Client | Trick Play | Seek | Multiple Audio | Multiple Subtitles |
| **MPEG-DASH** | **fMP4** | Yes | Yes | Yes<br>(Since Tizen 9.0) | No | No | No | Yes<br>(-16x ~ 16x) | Yes | Yes | Yes<br>(Since Tizen 3.0) |
| **Smooth Streaming** | **fMP4** | Yes | No | No | No | No | No | Yes<br>(-16x ~ 16x) | Yes | Yes | Yes |
| **HLS** | **fMP4**<br>(Since Tizen 3.0) | Yes | Yes | No | No | No | No | Yes<br>(-16x ~ 16x) | Yes | Yes | Yes |
| **HLS** | **MPEG-TS** | No | No | Yes<br>(Since Tizen 2.4) | Yes | Yes | Yes<br>(HLS v3) | Yes<br>(-16x ~ 16x, Since Tizen 3.0) | Yes | Yes<br>(Since Tizen 3.0) | Yes<br>(Since Tizen 3.0) |

Table 4. Streaming feature support

**Note**:

- When using Verimatrix, external audio playback is not supported.
- For seamless switching condition, audio and video packets should be processed with the same duration value. (frame rate, codec profile /level, sampling rate)
- Trick Play of HLS is available for content with `EXT-X-I-FRAME-STREAM_INF` tag.
- Widevine Modular(L1) and Trick Play are only supported to VOD streaming.

## HLS Tag Support

The folowing table shows the supported HTTP Live Streaming (HLS) tags for Samsung TV and the available Tizen platform version. The HLS tags list refers to [HTTP Live Streaming 2nd Edition](https://datatracker.ietf.org/doc/html/draft-pantos-hls-rfc8216bis-13).

| HLS Tag |  | HLS Protocol Version | Since |
| --- | --- | --- | --- |
| Basic Tags | `#EXTM3U` | Version 3 | Tizen 2.3 |
| Basic Tags | `#EXT-X-VERSION` | Version 3 | Tizen 2.3 |
| Media or Multivariant Playlist Tags | `#EXT-X-INDEPENDENT-SEGMENTS` | Version 6 | Not supported |
| Media or Multivariant Playlist Tags | `#EXT-X-START` | Version 6 | Not supported |
| Media or Multivariant Playlist Tags | `#EXT-X-DEFINE` | - | Not supported |
| Media Playlist Tags | `#EXT-X-TARGETDURATION` | Version 3 | Tizen 2.3 |
| Media Playlist Tags | `#EXT-X-MEDIA-SEQUENCE` | Version 3 | Tizen 2.3 |
| Media Playlist Tags | `#EXT-X-DISCONTINUITY-SEQUENCE` | Version 6 | Tizen 3.0 |
| Media Playlist Tags | `#EXT-X-ENDLIST` | Version 3 | Tizen 2.3 |
| Media Playlist Tags | `#EXT-X-PLAYLIST-TYPE` | Version 3 | Not supported |
| Media Playlist Tags | `#EXT-X-I-FRAMES-ONLY` | Version 4 | Tizen 2.4 |
| Media Playlist Tags | `#EXT-X-PART-INF` | Version 10<br>(HLS Low Latency) | Tizen 6.0 |
| Media Playlist Tags | `EXT-X-SERVER-CONTROL` | Version 10<br>(HLS Low Latency) | Tizen 6.0 |
| Media Segment Tags | `#EXTINF` | Version 3 | Tizen 2.3 |
| Media Segment Tags | `#EXT-X-BYTERANGE` | Version 4 | Tizen 2.4 |
| Media Segment Tags | `#EXT-X-DISCONTINUITY` | Version 3 | Tizen 2.3 |
| Media Segment Tags | `#EXT-X-KEY` | Version 3 | Tizen 2.3 |
| Media Segment Tags | `#EXT-X-MAP` | Version 5<br>(HLS fMP4 only) | Tizen 3.0 |
| Media Segment Tags | `#EXT-X-PROGRAM-DATE-TIME` | Version 3 | Tizen 3.0 |
| Media Segment Tags | `#EXT-X-GAP` | - | Not supported |
| Media Segment Tags | `#EXT-X-BITRATE` | Version 8 | Tizen 8.0 |
| Media Segment Tags | `#EXT-X-PART` | Version 10<br>(HLS Low Latency) | Tizen 6.0 |
| Media Metadata Tags | `#EXT-X-DATERANGE` | Version 7 | Tizen 3.0 |
| Media Metadata Tags | `#EXT-X-SKIP` | Version 10<br>(HLS Low Latency) | Tizen 6.0 |
| Media Metadata Tags | `#EXT_X_PRELOAD_HINT` | Version 10<br>(HLS Low Latency) | Tizen 7.0 |
| Media Metadata Tags | `#EXT-X-RENDITION-REPORT` | Version 10<br>(HLS Low Latency) | Tizen 6.0 |
| Multivariant Playlist Tags | `#EXT-X-MEDIA` | Version 4 | Tizen 2.4 |
| Multivariant Playlist Tags | `#EXT-X-STREAM-INF` | Version 3 | Tizen 2.3 |
| Multivariant Playlist Tags | `#EXT-X-I-FRAME-STREAM-INF` | Version 4 | Tizen 2.4 |
| Multivariant Playlist Tags | `#EXT-X-SESSION-DATA` | Version 7 | Not supported |
| Multivariant Playlist Tags | `#EXT-X-SESSION-KEY` | Version 7 | Tizen 2.4 |
| Multivariant Playlist Tags | `#EXT-X-CONTENT-STEERING` | - | Not supported |
| Custom Tags | `#EXT-X-CUE-IN` | - | Tizen 3.0 |
| Custom Tags | `#EXT-X-CUE-OUT` | - | Tizen 3.0 |
| Custom Tags | `#EXT-X-CUE-OUT-CONT` | - | Tizen 3.0 |

Table 5. HLS tag support

**Note**:

- Media Sequence number among streams/renditions should be same for sync.
- Discontinuity sequence number, if present in manifest file (.m3u8) must be in-sync among streams/renditions.

## MPEG DASH Attributes Support

The folowing table shows the supported MPEG-DASH Attributes and the available Tizen platform version.

| **Attributes** |  | **Spec Version** | **Since** |
| --- | --- | --- | --- |
| **Main** | **Child** |  |  |
| `MPD` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@mediaPresentationDuration` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@minBufferTime` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@type` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@profiles` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `Period` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@duration` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@start` |  | ISO/IEC 23009-1:2012 | Tizen 5.5 |
| `@Preselection` | `@id` | ISO/IEC 23009-1:2019 | Tizen 6.5 |
|  | `@PreselectionComponents` | ISO/IEC 23009-1:2019 | Tizen 9.0 |
|  | `@lang` | ISO/IEC 23009-1:2019 | Tizen 9.0 |
|  | `@Role` | ISO/IEC 23009-1:2019 | Tizen 9.0 |
| `AdaptationSet` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@codecs` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@lang` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@id` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@par` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@mimeType` |  | ISO/IEC 23009-1:2012 | Tizen 3.0 |
| `@ProducerReferenceTime` |  | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@id` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@wallClockTime` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@presentationTime` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `UTCTiming` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
| `Representation` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@bandwidth` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@mimeType` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@id` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@scanType` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@frameRate` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@width` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@height` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@audioSamplingRate` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@sar` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@presentationtimeOffset` |  | ISO/IEC 23009-1:2012 | Tizen 3.0 |
| `@ProducerReferenceTime` |  | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@id` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@wallClockTime` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `@presentationTime` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
|  | `UTCTiming` | ISO/IEC 23009-1:2012 | Tizen 10.0 |
| `AudioChannelConfiguration` |  | ISO/IEC 23009-1:2014 | Tizen 5.0 |
| `BaseURL` |  | ISO/IEC 23009-1:2014 | Tizen 3.0 |
| `@serviceLocation` |  | ISO/IEC 23009-1:2014 | Tizen 3.0 |
| `@dvb:priority` |  | ETSI TS 103 285 v1 | Tizen 3.0 |
| `@dvb:weight` |  | ETSI TS 103 285 v1 | Tizen 3.0 |
| `SegmentBase` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@indexRange` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@timescale` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
|  | `Initialization` | ISO/IEC 23009-1:2012 | Tizen 2.4 |
|  | `@range` | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `SegmentTemplate'@$Number$` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@startNumber` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@duration` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@initialization` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@media` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@timescale` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `SegmentTemplate'@$Time$` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
| `@timescale` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
| `@media` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
| `@initialization` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
|  | `SegmentTimeline` | ISO/IEC 23009-1:2014 | Tizen 5.5 |
|  | `@t` | ISO/IEC 23009-1:2014 | Tizen 5.5 |
|  | `@d` | ISO/IEC 23009-1:2014 | Tizen 5.5 |
|  | `@r` | ISO/IEC 23009-1:2014 | Tizen 5.5 |
|  | `@presentationTimeOffset` | ISO/IEC 23009-1:2014 | Tizen 9.0 |
| `SegmentList` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@timescale` |  | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `@duration` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
|  | `SegmentURL` | ISO/IEC 23009-1:2012 | Tizen 2.4 |
|  | `@media` | ISO/IEC 23009-1:2012 | Tizen 2.4 |
| `UTCTiming` |  | ISO/IEC 23009-1:2014 amd1 | Tizen 2.4 |
| `urn:mpeg:dash:utc:http-head` |  | ISO/IEC 23009-1:2014 amd1 | Tizen 2.4 |
| `urn:mpeg:dash:utc:http-xsdate` |  | ISO/IEC 23009-1:2014 amd1 | Tizen 2.4 |
| `urn:mpeg:dash:utc:http-iso` |  | ISO/IEC 23009-1:2019 | Tizen 5.0 |
| `urn:mpeg:dash:utc:direct` |  | ISO/IEC 23009-1:2019 | Tizen 5.0 |
| `ContentProtection` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
| `@schemeIdUri` |  | ISO/IEC 23009-1:2014 | Tizen 2.4 |
| `@cenc:pssh` |  | ISO/IEC 23001-7:2016 | Tizen 2.4 |
| `@cenc:default_KID` |  | ISO/IEC 23001-7:2016 | Tizen 2.4 |
| `@mspr:pro` |  | Playready in DASH v1.1 | Tizen 3.0 |
| `Location` |  | ISO/IEC 23009-1:2022 | Tizen 8.0 |
| `Event` | `@contentEncoding=base64` | ISO/IEC 23009-1:2022 | Tizen 8.0 |
| `SupplementalProperty` | `@schemeIdUri="urn:mpeg:dash:adaptation-set-switching:2016"` | ISO/IEC 23009-1:2019 | Tizen 8.0 |
| `ServiceDescription` | `Latency` | ISO/IEC 23009-1:2022 | Tizen 9.0 |
|  | `@referenceId` | ISO/IEC 23009-1:2022 | Tizen 9.0 |
|  | `@target` | ISO/IEC 23009-1:2022 | Tizen 9.0 |
|  | `@max` | ISO/IEC 23009-1:2022 | Tizen 9.0 |
| `Single DRM system` |  |  | Tizen 2.4 |
| `Multi DRM system` |  |  | Tizen 5.0 |

Table 6. MPEG-DASH attributes support

**Note**:

- The same drm key should be used for the audio segment and the video segment.
- Do not mux the audio segment and the video segment into one segment, but use them separately.

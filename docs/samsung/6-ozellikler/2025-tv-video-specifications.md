---
kaynak: https://developer.samsung.com/smarttv/develop/specifications/media-specifications/2025-tv-video-specifications.html
indirilme: 2026-12-26
---

# 2025 TV Video Specifications

Samsung Smart TV provides rich capabilities for video playback, using the available audio and video decoders. This topic describes the media formats supported by Samsung Smart TV, and the limitations on their support.

**Note**: The DTS Audio codec is not supported on 2025 TVs. For smooth playback, if a DTS Audio track is part of your manifest, make sure other audio tracks can be selected.
The WMV, VC-1, and WMA codecs are no longer supported on the 24TV_BASIC4, 2025 and later device models.
The RA (RealAudio), RV (RealVideo) codecs and RMVB (RealMedia Variable Bitrate) format are no longer supported on the 2026 and later device models.
Adaptive streaming officially supports seamless switching only for resolution and bitrate changes. Seamless playback is not guaranteed when other stream properties (such as the frame rate) change mid-stream.

## 25TV_PREMIUM1 (8K)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 7680x4320 | 60 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 3840x2160 | 120 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 3840x2160 | 30 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 7680x4320 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 120 | 80 |  |
| *.webm | WebM | VP9 (Profile 0/2) | 7680x4320 | 60 | 80 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 7680x4320 | 60 | 80 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 120 | 80 |  |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 1. 25TV_PREMIUM1 (8K) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.2 supported, seamless resolution change supported with Level 5.1 up to 3840x2160.
- HEVC 8K : Level 6.1 supported.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_PREMIUM2 (8K)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 7680x4320 | 60 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 3840x2160 | 120 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 3840x2160 | 30 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 7680x4320 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 120 | 80 |  |
| *.webm | WebM | VP9 (Profile 0/2) | 3840x2160 | 60 | 80 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 7680x4320 | 60 | 80 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 120 | 80 |  |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 2. 25TV_PREMIUM2 (8K) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.2 supported, seamless resolution change supported with Level 5.1 up to 3840x2160.
- HEVC 8K : Level 6.1 supported.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_PREMIUM3 (UHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main) | 4096x2160 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main) | 3840x2160 | 120 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 3840x2160 | 30 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 120 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 3840x2160 | 60 | 80 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 120 | 40 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 3. 25TV_PREMIUM3 (UHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.2 supported, seamless resolution change supported with Level 5.1 up to 3840x2160.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_PREMIUM4 (UHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main) | 4096x2160 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main) | 3840x2160 | 120 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 3840x2160 | 30 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 120 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 3840x2160 | 60 | 80 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 120 | 40 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 4. 25TV_PREMIUM4 (UHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.2 supported, seamless resolution change supported with Level 5.1 up to 3840x2160.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_STANDARD1 (UHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 Main10) | 4096x2160 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 Main10) | 1920x1080 | 120 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 3840x2160 | 30 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 60 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 1920x1080 | 120 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 3840x2160 | 60 | 80 | Vorbis |
| *.webm | WebM | VP9 (Profile 0/2) | 1920x1080 | 120 | 80 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 60 | 80 | Vorbis |
| *.webm | WebM | AV1 | 1920x1080 | 120 | 40 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 5. 25TV_STANDARD1 (UHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.1 supported, seamless resolution change supported up to 3840x2160.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_BASIC1 (UHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 3840x2160 | 30 | 50 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 60 | 50 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 3840x2160 | 60 | 50 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 3840x2160 | 60 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 3840x2160 | 60 | 50 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 3840x2160 | 60 | 40 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 6. 25TV_BASIC1 (UHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.1 supported.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_BASIC2 (FHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 60 | 50 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 1920x1080 | 60 | 50 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 60 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 1920x1080 | 60 | 40 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 1920x1080 | 60 | 50 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 20 | Vorbis |
| *.webm | WebM | AV1 | 1920x1080 | 60 | 40 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 20 | RealAudio 6 |

Table 7. 25TV_BASIC2 (FHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- HEVC FHD: Level 4.1 supported.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

## 25TV_BASIC3 (UHD)

| File<br>Extension | Container | Video Codec | Resolution | Frame Rate<br>(fps) | Bit Rate<br>(Mbps) | Audio Codec |
| --- | --- | --- | --- | --- | --- | --- |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 4096x2160 | 30 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.264 BP/MP/HP | 1920x1080 | 120 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 4096x2160 | 60 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | HEVC (H.265 - Main, Main10) | 1920x1080 | 120 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Motion JPEG | 1920x1080 | 60 | 80 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-4 SP/ASP | 1920x1080 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-2 | 1920x1080 | 60 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | MPEG-1 | 1920x1080 | 30 | 60 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | Microsoft MPEG-4 version 1/2/3 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | H.263 Sorenson | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | VP6 | 1920x1080 | 30 | 20 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 4096x2160 | 60 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.avi<br>*.mkv<br>*.asf<br>*.mp4<br>*.mov<br>*.3gp<br>*.vro<br>*.mpg<br>*.mpeg<br>*.ts<br>*.tp<br>*.trp<br>*.flv<br>*.vob<br>*.svi<br>*.m2ts<br>*.mts | AVI<br>MKV<br>ASF<br>MP4<br>3GP<br>MOV<br>FLV<br>VRO<br>VOB<br>PS<br>TS | AV1 | 1920x1080 | 120 | 100 | AC3<br>LPCM<br>ADPCM(IMA, MS)<br>AAC<br>HE-AAC<br>DD+<br>MPEG(MP3)<br>MPEG-H<br>AC-4<br>OPUS<br>G.711(A-Law, µ-Law) |
| *.webm | WebM | VP9 (Profile 0/2) | 4096x2160 | 60 | 100 | Vorbis |
| *.webm | WebM | VP9 (Profile 0/2) | 1920x1080 | 120 | 100 | Vorbis |
| *.webm | WebM | VP8 | 1920x1080 | 60 | 40 | Vorbis |
| *.webm | WebM | AV1 | 4096x2160 | 60 | 100 | Vorbis |
| *.webm | WebM | AV1 | 1920x1080 | 120 | 100 | Vorbis |
| *.rmvb | RMVB | RV8/9/10 (RV30/40) | 1920x1080 | 60 | 60 | RealAudio 6 |

Table 8. 25TV_BASIC3 (UHD) video specifications

### General Limitations

- Media with errors cannot be played with some codecs.
- Media cannot be played if the file is corrupted or the information in the container is wrong.
- Media with higher bit or frame rate than specifications can cause video or audio playback to stall.
- Seek (jump) function is not supported if the index table is corrupted.
- Network streaming content playback can be choppy, depending on network status.
- Some USB and digital camera devices can be incompatible with the player.
- Videos playing on the panel can be shown at lower frame rates than the original sources.
- HbbTV applications may be incompatible with certain codec combinations that are not mandated by the HbbTV specification.

### Video Decoder Limitations

- H.264 FHD: Level 4.2 supported (FMO/ASO/RS not supported).
- H.264 UHD: Level 5.1 supported.
  - MSE supports resolutions up to FHD; it does not support UHD.
- HEVC FHD: Level 4.1 supported.
- HEVC UHD: Level 5.1 supported.
- HEVC: Supported only for MKV/MP4/TS containers.
- GMC 2 and higher: Not supported.

### Audio Decoder Limitations

- QCELP and AMR NB/WB: Not supported.
- MPEG-H: Only supported on target devices for South Korea.
- Vorbis: 5.1 channel supported.
- DD+: 5.1 channel supported.
- Sampling rates 8, 11.025, 12, 16, 22.05, 24, 32, 44.1, and 48 kHz supported, depending on codec.

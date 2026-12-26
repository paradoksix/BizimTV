---
kaynak: https://developer.samsung.com/smarttv/develop/faq/multimedia-streaming.html
indirilme: 2026-12-26
---

# Multimedia Streaming Q&A

The following questions are related to streaming media in applications.

FAQ Search Form

Search

Q1. How do I retrieve the current stream information?

You can retrieve various stream property information, such as the current bandwidth, current bitrate, and available bitrates, using the `getCurrentStreamInfo()` and `getStreamingProperty()` methods of the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md).

Make sure playback is in progress before retrieving the current stream properties.

TV

HTV

#stream property

Q2. What is the maximum streaming buffer size?

By default, the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) implements a 10 second or 15 MB buffer.

You can define the buffer size, in seconds or bytes, using the `setBufferingParam()` method. While there is no maximum buffer size, it is not recommended to modify the default values.

TV

HTV

#buffer size

Q3. Can I implement audio quality or video resolution switching during playback?

Switching the audio quality or video resolution during playback is not supported. However, you can switch between audio tracks during playback.

TV

HTV

#audio quality

#video resolution

Q4. Can I implement adaptive streaming?

Yes, you can implement adaptive streaming with the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md). For more information, see [Adaptive Streaming](../5-uygulama-gelistirme/adaptive-streaming.md).

TV

HTV

#adaptive streaming

#http live streaming

Q5. How do I implement 4K UHD adaptive streaming?

Adaptive streaming media playback is implemented using the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) in the same way as other media. For more information, see [Adaptive Streaming](../5-uygulama-gelistirme/adaptive-streaming.md).

To enable streaming 4K UHD video, use the `setStreamingProperty()` method to set the `SET_MODE_4K` property to `TRUE`. For more information, see [4K 8K UHD video](../5-uygulama-gelistirme/4k-8k-uhd-video.md).

If you implement adaptive streaming that can change the video resolution, make sure the `SET_MODE_4K` property is `TRUE` when the stream switches to 4K UHD resolution.

TV

HTV

#4k uhd

#adaptive streaming

Q6. Are cookies supported for HTTP Live Streaming (HLS) content?

Cookies can be used if the DRM implementation requires them. However, cookie reception must be handled on the server side.

Whenever possible, use local storage instead of cookies, since the application is not a Web page on the Internet, and consequently does not have a domain name.

TV

HTV

#http live streaming

#cookies

Q7. Is seeking supported for HTTP Live Streaming (HLS)?

The `seekTo()`, `jumpForward()`, and `jumpBackward()` methods of the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) are supported for live HLS streams. If you want to use live seek, the streaming server must maintain past and future segments. The seekable range is limited to the segments maintained on the server.

**Note**: To retrieve the live stream duration, use the `getStreamingProperty("GET_LIVE_DURATION")` method instead of the `getDuration()` method.

Live seek is supported for Verimatrix DRM-protected content since 2016 TV models.

TV

HTV

#http live streaming

Q8. Is UDP multicasting supported?

No. Samsung TVs do not support the UDP protocol.

Multicast streaming is supported on 2012 to 2015 models using Samsung Legacy Platform, but only through the HTTP and RTP protocols.

Hotel TV supports UDP streaming. Refer to the [detailed specification](https://developer.samsung.com/smarttv/develop/devices/b2btv/additional-media-specifications.html).

TV

HTV

#multicast

#udp

Q9. Which MPEG-DASH data configurations are available?

MPEG-DASH data can be specified in various ways, such as using a number-based or time-based segment template, or as a byte range. For more information, see the ISO/IEC 23009-1 specification.

TV

HTV

#mpeg dash

Q10. Do Samsung TVs support streaming media at different resolutions and FPS than the specification values?

No. Samsung TVs do not support media up or down-scaling. The media content must follow the [resolution and FPS specifications](../6-ozellikler/media-specifications.md) for the applicable video codec.

TV

HTV

#resolution

#fps

#specification values

Q11. While playing HLS content, when the video resolution is switched, the audio goes out of sync. How do I fix this?

To prevent audio sync issues, make sure that all video resolutions in the HLS content have the same frame rate (FPS).

TV

HTV

#http live streaming

#video resolution

#audio sync

Q12. When I use the HLS tag "EXT-X-VERSION: 5", media playback encounters corruption issues. How do I fix this?

Check that the TV supports the specified HLS tag version. For more information, see [HLS Tag Support](../6-ozellikler/general-specifications.md).

TV

HTV

#http live streaming

#corruption

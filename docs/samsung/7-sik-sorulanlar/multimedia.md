---
kaynak: https://developer.samsung.com/smarttv/develop/faq/multimedia.html
indirilme: 2026-12-26
---

# Multimedia Q&A

The following questions are related to implementing multimedia playback features.

FAQ Search Form

Search

Q1. How do I implement subtitles?

Video playback using the HTML `video` element supports external subtitles in WebVTT format. For more information, see [Adding Captions and Subtitles](../5-uygulama-gelistirme/using-video-elements.md).

The [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) supports both internal and external subtitles in a variety of formats. For information on configuring subtitle tracks with the AVPlay API, see [Subtitles](../5-uygulama-gelistirme/subtitles.md).

**Note**: To display internal subtitles, the user must switch on the "Caption" setting on the TV.

On some TV models, the "Caption" setting is available only when the TV input source is the broadcast signal.

TV

HTV

#subtitles

Q2. Can I implement video playback using the HTML5 "video" element?

Yes. For implementation information, see [Using Video Elements](../5-uygulama-gelistirme/using-video-elements.md).

Alternatively, you can also implement video playback [using the AVPlay API](../5-uygulama-gelistirme/using-avplay.md).

TV

HTV

#html5

#video element

Q3. How do I implement media playback with the AVPlay API?

For information about implementing media playback with the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md), see [Using AVPlay](../5-uygulama-gelistirme/using-avplay.md). The AVPlay API allows you to play media content with features not supported in HTML5, such as [adaptive streaming](../5-uygulama-gelistirme/adaptive-streaming.md), [additional subtitle formats](../5-uygulama-gelistirme/subtitles.md), and [4K 8K UHD video](../5-uygulama-gelistirme/4k-8k-uhd-video.md).

TV

HTV

#avplay api

#adaptive streaming

Q4. How do I handle multitasking for media playback using AVPlay?

When implementing multitasking, if you use the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) to play media content, do not call the `pause()` and `play()` methods when the application is hidden and resumed. Instead, call the `suspend()` method to save the playback state, and the `restore()` method to restore it:

```
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    // Behavior when the application is hidden
    webapis.avplay.suspend();
  } else {
    // Behavior when the application is resumed
    webapis.avplay.restore();
  }
});
```

For more information, see [Multitasking](../5-uygulama-gelistirme/multitasking.md).

TV

HTV

#avplay api

#multitasking

Q5. Do Samsung TVs support multiple audio or subtitle tracks?

Yes, you can implement [multiple audio tracks](../5-uygulama-gelistirme/using-avplay.md) and [multiple subtitle tracks](../5-uygulama-gelistirme/subtitles.md) using the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md).

If you are not using the AVPlay API, you can implement multiple subtitle tracks for an HTML5 `video` element. For more information, see [Adding Captions and Subtitles](../5-uygulama-gelistirme/using-video-elements.md).

TV

HTV

#subtitle

#audio track

#multiple tracks

Q6. Can I play media using a "video" element and an "AVPlay" instance at the same time?

No. A `video` element and an `AVPlay` instance cannot play content simultaneously.

TV

HTV

#video element

#avplay api

Q7. How do I check whether the TV supports 4K UHD video?

To check whether the TV supports 4K UHD resolution, use the `isUdPanelSupported()` method of the [ProductInfo API](../5-uygulama-gelistirme/productinfo-api.md).

TV

HTV

#4k uhd

#productinfo api

Q8. How do I retrieve the current playback time using the AVPlay API?

To retrieve the current playback time, use the `getCurrentTime()` method. It returns the playback time in milliseconds.

TV

HTV

#avplay api

#playback time

Q9. Can I override the screen aspect ratio during media playback?

You can specify whether a video is displayed in fullscreen mode, letterbox mode, or the video's aspect ratio, using the `setDisplayMethod()` method of the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md).

**Note**: Overriding the video's original aspect ratio can cause video image distortion.

TV

HTV

#aspect ratio

#override

Q10. Does the AVPlay API support rotating the video image?

No. The [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) plays the video content as delivered. It does not support rotating or mirroring the video image.

TV

HTV

#avplay api

#rotate

#mirror

Q11. Can I disable the captioning feature from within my application?

No. Subtitle visibility can be controlled from within the application, but closed captioning must be enabled or disabled in the TV settings. If the media content has both closed captioning and subtitles, you can prompt the user to open the TV settings and disable captioning, or you can avoid implementing software subtitles.
The hotel TVs, however, provide the caption handling methods like `getMenuValue()` and `setMenuValue()` with `CAPTION_ONOFF_KEY`. Refer to the [TvInfo API](../5-uygulama-gelistirme/samsung-tvinfo-api.md).

TV

HTV

#caption

Q12. Can I implement switching the audio mode from within the application?

No, switching the TV audio mode is not supported by the API. The user must select the audio mode from the TV menu.

TV

#audio mode

Q13. Can I use the "autoplay" and "loop" attributes in HTML "video" elements?

Yes, the `autoplay` and `loop` attributes for the HTML `video` element are supported on Samsung Smart TVs.

TV

HTV

#video element

#autoplay

#loop

Q14. Is the HTML5 "getVideoPlaybackQuality()" method supported?

No, the `getVideoPlaybackQuality()` method of the [HTMLVideoElement interface](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/) is not supported.

TV

HTV

#html5

#getvideoplaybackquality

Q15. Is a backward jump implementation required?

No. Although allowing the user to jump backwards improves the user experience, it is not a required feature. When you submit the application for publishing, if it does not support backwards jump, make sure to mention it in your application UI description file.

TV

HTV

#jump

#backward

Q16. Can I create a link that opens streaming content in another application?

To implement launching another application, you need the other application's application ID. Since application IDs are confidential, you can only launch other applications that you have developed.

However, if the streaming service you want to use, such as YouTube, has an HTML embedding functionality, you can use it in your application to stream content from that service.

TV

HTV

#embedding

#html

#streaming content

Q17. Why are my HTML "video" elements not playing content?

Make sure the video format is supported by the TV. For information on video format support, see [Media Specifications](../6-ozellikler/media-specifications.md). Implement checks to ensure that the video format is supported before you attempt playback.

TV

HTV

#video element

Q18. How do I handle AVPlay errors?

To handle AVPlay errors, implement the `onerror()` event handler, which returns the error code. For more information and error code definitions, see the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md).

TV

HTV

#avplay api

#error code

Q19. When using the AVPlay API, why are subtitles not working?

Make sure the application is setting the correct subtitle track. To retrieve the list of tracks in a media stream:

```
var trackInfo = webapis.avplay.getTotalTrackInfo();
var text = 'type of track info: ' + typeof trackInfo + '';
text += 'length: ' + trackInfo.length + '';
for (var i = 0; i  trackInfo.length; i++) {
  text += 'index: ' + trackInfo[i].index + '';
  text += 'type: ' + trackInfo[i].type + '';
  text += 'extra_info: ' + trackInfo[i].extra_info + '';
}
```

For more information on selecting a subtitle track, see [Switching Subtitle Tracks](../5-uygulama-gelistirme/subtitles.md).

TV

HTV

#avplay api

#subtitle

Q20. When I play media with the AVPlay API, there is no video, only audio. How do I fix this?

Make sure you have set the appropriate display area for the content, using the `setDisplayRect()` method. For more information, see [Using AVPlay](../5-uygulama-gelistirme/using-avplay.md).

If the media is 4K UHD content, you must also check that the TV supports it and [4K 8K UHD video](../5-uygulama-gelistirme/4k-8k-uhd-video.md).

TV

HTV

#avplay api

#no video

Q21. Why does closed captioning text appear extra wide on the screen?

Captioning text is rendered with fixed-width (monospace) fonts, which can appear wider than variable-width (proportional) fonts.

TV

HTV

#closed caption

Q22. On a TV with closed captioning enabled, why are the captions missing from the picture in picture (PiP) window within my application?

Closed captions are shown only when focus is on the TV broadcast window. To show closed captions in a PiP window, you must move focus to it.

TV

HTV

#closed caption

#picture in picture

Q23. Why am I unable to use the "seekTo()" method to move to the 0 millisecond timestamp?

The `seekTo()` method of the [AVPlay API](../5-uygulama-gelistirme/avplay-api.md) cannot be used to move to the video start time (0 milliseconds) or end time. To move to the beginning of a video, you can stop and restart the video, or move to a position close to the beginning, such as 1000 milliseconds.

TV

HTV

#timestamp

#seekto

Q24. When starting media playback, I get the "PLAYER_ERROR_CONNECTION_FAILED" error. How do I fix this?

The connection failed error occurs when the `AVPlay` instance is unable to access the media content. Make sure the URL is correct, the media server is accessible, and the connection uses the appropriate security settings and certificates.

TV

HTV

#network connection

#media playback

Q25. When I start playing a video with multiple audio tracks, why is there no audio?

When the media has multiple audio tracks, you must use the `setSelectTrack()` method to define the audio track to play. The method must be called when the `AVPlay` instance is in the playing state.

**Note**: For Smooth Streaming only, the `setSelectTrack()` method can also be called during the ready state.

TV

HTV

#multiple audio tracks

#no audio

Q26. When I use the "setVolume()" method to control the volume level, the volume changes but no volume UI is shown. Is this intentional?

Yes. The `setVolume()` method of the [TVAudioControl API](../5-uygulama-gelistirme/tvaudiocontrol-api.md) does not show the TV's built-in volume UI. You must implement your own volume UI.

TV

HTV

#volume level

Q27. Video playback is stuck on a black screen. How do I fix this?

Poor network connectivity can cause media to load slowly. To inform the user that content is still loading, implement a loading screen.

TV

HTV

#network connectivity

#black screen

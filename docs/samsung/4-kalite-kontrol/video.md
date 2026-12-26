---
kaynak: https://developer.samsung.com/smarttv/develop/development-checklist/video.html
indirilme: 2026-12-26
---

# Video

This topic describes test cases and pass criteria related to video playback features.

## General Playback

**VI-GP-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that content playback is functional.

Pass criteria:

- The loading indicator disappears when playback begins.
- The application plays the selected video.
- The video has image and sound.
- VOD playback does not show corrupted visuals.
- VOD playback does not require excessive buffering.
- Network or server errors do not occur during VOD playback.
- Paid content can be played in its entirety.
- The application does not freeze or lock up the device.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html)

**VI-GP-02** (TV: Yes, HTV: Yes, Signage: Yes)

During streaming playback, if playback is not possible, check that it is handled appropriately.

Pass criteria:

- When the network connection or the video is unavailable, an appropriate error message or loading banner is shown and appropriate error handling is implemented.
- Related Info: [Checking Network Status](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/checking-network-status.html)

**VI-GP-03** (TV: Yes, HTV: Yes, Signage: Yes)

If the media has no video image, or the image is not supported, check that an alternative image is shown.

Pass criteria:

- If the media has no video image, or the image is not supported, an alternative image is shown.
- The alternative image is shown properly and matches the application layout.
- A thumbnail is available for the alternative image.

**VI-GP-04** (TV: Yes, HTV: Yes, Signage: Yes)

During video playback, check that it is possible to switch to another video.

Pass criteria:

- Playback switches to the newly-selected video.
- The loading screen disappears when the new video begins playback.

**VI-GP-05** (TV: Yes, HTV: Yes, Signage: Yes)

If the application has a "resume" feature, check that it is functional.

Pass criteria:

- While playing VOD content, return to the previous menu. Selecting the same video continues playback from where it was interrupted.

**VI-GP-06** (TV: Yes, HTV: Yes, Signage: Yes)

If the application sorts videos into various categories, check that videos in all categories are playable.

Pass criteria:

- The videos in all categories are playable.

**VI-GP-07** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that playing video at an increased playback rate works properly.

Pass criteria:

- The increased playback rate is maintained for the entire length of the video.
- When the video is finished playing, the application returns to the previous page.
- Media playback does not cause the application to freeze or lock up the device.

**VI-GP-08** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the application functions normally after being left running for a long time.

Pass criteria:

- After being left running for a long time, the application remains responsive and functions normally.
- Pause video playback and wait until the screensaver switches on. Clicking play resumes playback.
- After video playback has finished, no green or pink noise is shown on the screen.
- Related Info: [Setting Screensaver](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/setting-screensaver.html)

**VI-GP-09** (TV: Yes, HTV: Yes, Signage: Yes)

Check that playback times are displayed correctly.

Pass criteria:

- The current play time, remaining time, and total time are displayed correctly, both during and after video playback.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html)

**VI-GP-10** (TV: Yes, HTV: Yes, Signage: Yes)

When playback begins, check that the progress bar is shown in the starting position.

Pass criteria:

- The progress bar is in the starting position at the beginning of the video.

## Playback Controls

**VI-PC-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the playback control keys or UI buttons are functional while VOD content is loading.

Pass criteria:

- The playback control keys are functional and do not cause the application to freeze or lock up the device.
- Playback control is possible during video loading.
- Clicking the seek (fast-forward and rewind) keys does not cause the application to freeze or lock up the device.
- Playback can be paused using the pause key.
- Clicking the seek keys does not cause the video to be stuck on loading.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html), [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**VI-PC-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the seek (fast-forward and rewind) keys or UI buttons work as described in the application description and help bar.

Pass criteria:

- Clicking the seek keys does not cause the application to freeze or lock up the device.
- The seek keys work properly in both small- and full-screen mode.
- The seek UI is displayed correctly.
- The seek UI is functional.
- All playback rates specified in the application description are functional.
- Clicking the seek keys does not restart video playback, unless this feature is specified in the application description.
- Clicking the seek keys skips through the video at an appropriate rate.
- Clicking the seek keys does not cause excessive buffering.
- Enabling 2x playback does not cause the application to go to the main screen.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html), [Playing Video](https://developer.samsung.com/SmartTV/design/media-player.html#playing-video), [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**VI-PC-03** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the seek (fast-forward and rewind) keys or UI buttons work properly, even when clicked multiple times.

Pass criteria:

- Clicking the seek keys does not cause the application to freeze or lock up the device.
- Clicking the seek keys does not cause excessive buffering.
- Enabling 2x playback does not cause the application to go to the main screen.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**VI-PC-04** (TV: Yes, HTV: Yes, Signage: Yes)

During fast-forward or rewind, check that playback can be paused, stopped, or resumed.

Pass criteria:

- The play, pause, and stop keys are functional.
- Clicking the play, pause, or stop key does not cause the application to freeze or lock up the device.
- Clicking the play, pause, or stop key does not cause excessive buffering.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html), [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**VI-PC-05** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the pause and stop keys or UI buttons work as described in the application description and help bar.
Note: When using the 2015 Samsung Smart Remote, the Play/Pause key can require 2 clicks to trigger the key press.

Pass criteria:

- The stop key is functional.
- The stop key stops playback immediately without causing buffering.
- When video playback is stopped in full-screen mode, the application returns to small-screen mode or to the previous menu.
- The pause key only pauses playback and does not close or stop the video.
- Playback can be resumed after pausing.
- Resuming playback after pausing does not cause excessive buffering.
- After resuming playback, the playback control keys are functional.
- Related Info: [Media Playback](https://developer.samsung.com/SmartTV/develop/guides/multimedia/media-playback/using-video-elements.html), [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**VI-PC-06** (TV: Yes, HTV: Yes, Signage: Yes)

When a playback control key or UI button is clicked, check that it becomes deactivated but the other playback control keys are clickable and functional.

Pass criteria:

- When a playback control key is clicked, it is deactivated but the other playback control keys are clickable and functional. For example, if the play key has been clicked, it is deactivated but other keys, such as fast-forward, rewind, and stop, are functional.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

## Screen Modes

**VI-SM-01** (TV: Yes, HTV: Yes, Signage: Yes)

While video playback is paused, check that switching between small-screen and full-screen modes works properly.

Pass criteria:

- After switching screen modes, the video is correctly resized and visible.
- After switching screen modes, playback can be resumed.

**VI-SM-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that switching between small-screen and full-screen modes works properly.

Pass criteria:

- The same video image is shown in small-screen and full-screen modes.
- After switching screen modes, the video is correctly resized and visible.
- After switching screen modes during video buffering, the video is correctly resized and visible.
- When the screen mode is switched during playback, the video continues playing without interruption.
Exception: If the small-screen and full-screen layouts are different, the video can be paused when the screen mode changes.
- If mute is switched on, it stays on when switching screen modes.
- When video playback is finished in full-screen mode, the application returns to small-screen mode or to the previous menu.

**VI-SM-03** (TV: Yes, HTV: Yes, Signage: Yes)

When full-screen video playback is finished, check that the application leaves full-screen mode.

Pass criteria:

- The application returns to small-screen mode or to the previous menu.

## Sound

**VI-SO-01** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that the volume and mute keys are functional.

Pass criteria:

- The volume and mute keys are functional and do not close the video or cause the application to go to the main screen.
- When mute is switched on, clicking the mute or volume keys switches volume back on.
- While controlling the volume, the volume level UI is displayed.
- When mute is switched on, the mute UI is displayed.
- When mute is switched off, the mute UI is hidden.

**VI-SO-02** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

While mute is switched on, check that it stays on when the playback control keys are clicked.

Pass criteria:

- When the playback control keys are clicked, mute stays on.

## Synchronization

**VI-SY-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the audio and video are synchronized during playback.

Pass criteria:

- Audio and video are synchronized during playback.
- Audio and video remain synchronized after using the playback control keys.

**VI-SY-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that subtitles are synchronized with the audio and video during playback.

Pass criteria:

- The subtitles are synchronized with the audio and video.
- Related Info: [Subtitles](https://developer.samsung.com/SmartTV/develop/guides/multimedia/subtitles.html)

**VI-SY-03** (TV: Yes, HTV: Yes, Signage: Yes)

Check that subtitles pause and resume correctly.

Pass criteria:

- When video playback is paused, subtitle display is paused.
- When video playback is resumed, subtitle display resumes and is synchronized with the media.
- Related Info: [Subtitles](https://developer.samsung.com/SmartTV/develop/guides/multimedia/subtitles.html)

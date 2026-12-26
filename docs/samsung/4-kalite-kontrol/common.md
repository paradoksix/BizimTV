---
kaynak: https://developer.samsung.com/smarttv/develop/development-checklist/common.html
indirilme: 2026-12-26
---

# Common

This topic describes test cases and pass criteria related to common application features.

## General

**CO-GE-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that application pages load and the application responds to clicked keys within a reasonable amount of time.

Pass criteria:

- The application responds in at most 30 seconds.
- Related Info: [Launch Time Optimization](https://developer.samsung.com/SmartTV/develop/guides/application-performance-improvement/launch-time-optimization.html)

**CO-GE-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the supported languages listed in the application description are properly supported.

Pass criteria:

- All languages listed in the application description are supported.

**CO-GE-03** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the application works normally after being left running for a long time.

Pass criteria:

- After being left running for a long time, the application remains responsive and works normally.

**CO-GE-04** (TV: Yes, HTV: Yes, Signage: Yes)

Check that all menus and features are implemented as described in the application description.

Pass criteria:

- All menus and features are implemented and work as described.

**CO-GE-05** (TV: Yes, HTV: Yes, Signage: Yes)

Close the application by clicking the exit key or the close button, then relaunch it from Smart Hub or Apps panel. Check that the application works properly and does not initiate unnecessary content updates.
Note: Test both the on-screen and the remote control exit keys.

Pass criteria:

- The application runs normally.
- Unnecessary updates are not initiated.
- Related Info: [Terminating Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/terminating-applications.html)

**CO-GE-06** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the TV recovers from being switched off while content is loading.

Pass criteria:

- While content is loading in the application, switch the TV off using the power key. After a few seconds, click the power key again. The TV switches on.

**CO-GE-07** (TV: Yes, HTV: Yes, Signage: Yes)

After launching the application from the Smart Hub first screen or Apps panel, check that application termination and multitasking works properly.

Pass criteria:

- When the return or exit key is clicked, the application is terminated.
- When the Smart Hub key is clicked, the application is moved to the background and the Smart Hub first screen is shown.
- For TV models that do not support multitasking, when the Smart Hub key is clicked, the application is terminated and the Smart Hub first screen is shown.
- Related Info: [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html), [Terminating Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/terminating-applications.html)

**CO-GE-08** (TV: Yes, HTV: No, Signage: Yes)

During media playback, switch off the device. When the device is switched on again, check that the application's previous screen or detail page is shown.

Pass criteria:

- The application's previous screen or detail page is shown.
- Related Info: [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html)

## Connection

**CO-CN-01** (TV: Yes, HTV: Yes, Signage: Yes)

After network disconnection and reconnection, including during media playback, check that the application resumes working normally.

Pass criteria:

- The application does not freeze when the network connection is lost.
- If the network is disconnected and reconnected, while the application is launching, it is not stuck on loading and the return key is functional.
- When the network is reconnected, the network disconnected message is dismissed.
- Related Info: [Checking Network Status](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/checking-network-status.html)

**CO-CN-02** (TV: Yes, HTV: Yes, Signage: Yes)

If the network connection is lost while the application is running, including during media playback, check that a notification message is shown.

Pass criteria:

- When the network connection is lost, a message is shown.
- When the network disconnected message is shown, the application does not lock up the device or cause it to reboot.
- Related Info: [Checking Network Status](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/checking-network-status.html)

**Note**: If your application content cannot be accessed due to [HTTP client or server issues](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes), you must show a clear error message with information on what to do or who to contact for support. Remember that Samsung cannot provide support to TV users with issues related to content availability within your application.

**CO-CN-03** (TV: Yes, HTV: Yes, Signage: Yes)

While loading or buffering content, check that a loading or progress indicator is shown.

Pass criteria:

- A loading or progress indicator is present.
- Related Info: [Progress Indicators](https://developer.samsung.com/SmartTV/design/apps-screen.html#progress-indicators)

## Installation

**CO-IN-01** (TV: Yes, HTV: Yes, Signage: No)

For 2016 and newer models, if the application supports Smart Hub Preview, check that during installation, the application icon and preview can be automatically added to the Smart Hub Apps Preview.

Pass criteria:

- When installing the application, if "Add to Home" is selected, the application icon and preview are added to the Smart Hub Apps Preview.

**CO-IN-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the application can be run immediately after installation.

Pass criteria:

- After installing the application, when "Run Now" or the application icon in Smart Hub is clicked, the application launches.

**CO-IN-03** (TV: Yes, HTV: Yes, Signage: Yes)

If the application requires privileges, on the application details page, check that the following paragraph is shown below the "Install" button:
"Check the app permissions by selecting More in the information area. By selecting Install, you agree to grant those permissions to this app."

Pass criteria:

- On the application details page, the required text is present.

**CO-IN-04** (TV: Yes, HTV: Yes, Signage: Yes)

If the application requires privileges, check that the privileges required by the application match those listed on the application details page.

Pass criteria:

- The privileges required by the application match those listed on the application details page.
- Related Info: [Configuring Web Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/configuring-tv-applications.html)

## Keyboard/IME

**CO-KI-01** (TV: Yes, HTV: Yes, Signage: Yes)

When using the Samsung IME, if the entered text exceeds the character limit, check that the application works properly.

Pass criteria:

- Exceeding the character limit does not cause unexpected behavior or lock up the device.

**CO-KI-02** (TV: Yes, HTV: Yes, Signage: Yes)

When entering text, check that the text does not overflow the bounds of the input box.

Pass criteria:

- The entered text stays inside the input box.

**CO-KI-03** (TV: Yes, HTV: Yes, Signage: Yes)

When the Samsung or application IME language is changed, check that the IME is changed accordingly.

Pass criteria:

- Language-specific characters are input correctly.

**CO-KI-04** (TV: Yes, HTV: Yes, Signage: Yes)

Check that special characters and spacing can be input and displayed correctly in the application.

Pass criteria:

- Special character input does not cause the application to freeze or crash.
- Special characters are displayed correctly.
- Special character input stays inside the input box.
- Search works properly with special characters.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

**CO-KI-05** (TV: Yes, HTV: Yes, Signage: Yes)

When using the Samsung IME with the XT9 predictive text feature, if the entered word exceeds the 64-character length limit, check that the application works properly.

Pass criteria:

- Exceeding the character limit does not cause unexpected behavior or lock up the device.

**CO-KI-06** (TV: Yes, HTV: Yes, Signage: Yes)

Connect a physical keyboard to the device and launch the application. If the application does not support external keyboards, only the keyboard keys with remote control key equivalents are functional.

Pass criteria:

- Only the keyboard keys with remote control key equivalents are functional.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

**CO-KI-07** (TV: Yes, HTV: Yes, Signage: Yes)

While the application is running, connect, disconnect, and reconnect a physical keyboard to the device. Check that the keyboard works properly.

Pass criteria:

- The physical keyboard is detected properly.
- Keyboard input works properly.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

**CO-KI-08** (TV: Yes, HTV: Yes, Signage: Yes)

If the application supports physical keyboards, check that all keyboard characters can be input correctly, including modified characters.
Note: When modifier keys (such as "Ctrl" and "AltGr") are pressed, the virtual IME does not show the modified characters.

Pass criteria:

- All keyboard characters can be input correctly, including modified characters.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

**CO-KI-09** (TV: Yes, HTV: Yes, Signage: Yes)

If the application implements special functions for specific keyboard keys, check that they work as described in the application description.

Pass criteria:

- Keyboard keys with special functions work as described.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

**CO-KI-10** (TV: Yes, HTV: Yes, Signage: Yes)

Connect a physical keyboard to the device and launch the application. Check that the keyboard keys with remote control key equivalents work correctly.
Note: During text input, these keys can function as normal keyboard keys instead of remote control keys.

Pass criteria:

- When the keyboard key is clicked, the corresponding remote control key function, if applicable, is activated.
- Related Info: [Keyboard/IME](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/keyboardime.html)

## Multitasking

**CO-MT-01** (TV: Yes, HTV: No, Signage: No)

During media playback, send the application to the background by clicking the Smart Hub key. Check that the application resumes properly from the Apps panel or the Smart Hub first screen.

Pass criteria:

- When the application resumes, media playback resumes in the same state as before, or the application shows the previous page.
- If the application implements a shortcut key for resuming playback, it works properly.
- Related Info: [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html)

**CO-MT-02** (TV: Yes, HTV: No, Signage: No)

While viewing a TV channel, launch the application. Click the Smart Hub key to send the application to the background. Check that the same TV channel is shown.

Pass criteria:

- The same TV channel is shown before launching the application and after sending it to the background.
- Related Info: [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html)

**CO-MT-03** (TV: Yes, HTV: No, Signage: No)

During media playback, click the Smart Hub key to send the application to the background. Disconnect and reconnect the network, then resume the application. Check that media playback resumes correctly.

Pass criteria:

- After resuming the application, audio and video playback work normally.
- Related Info: [Multitasking](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/multitasking.html)

**CO-MT-04** (TV: Yes, HTV: No, Signage: No)

While the application is in use, such as during media playback or showing a detail page, send the application to the background. Uninstall and reinstall the application. Check that the application is reinitialized.

Pass criteria:

- After reinstalling the application, when it is launched, it opens to the first page.

## Prelaunching

**CO-PL-01** (TV: Yes, HTV: No, Signage: No)

For TV models that support prelaunching, check that it works properly. Add the application to the left side of the Smart Hub launcher and power cycle the TV. After 3 minutes, launch the application.

Pass criteria:

- After the TV has been switched back on, the audio and video work properly.
- The application launches immediately without showing a loading screen.
- When the application is launched, it works normally.
- Related Info: [Prelaunching Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/prelaunching-applications.html)

## Privacy

**CO-PR-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that all personally-identifiable information is deleted with application deletion. The term "personally-identifiable information" is used as defined in the Online Privacy Protection Act.

Pass criteria:

- After deleting the application, reinstall it. No personally-identifiable information from the previous installation is available.

## Search

**CO-SE-01** (TV: Yes, HTV: Yes, Signage: No)

Check that searching with an empty search box is handled appropriately.

Pass criteria:

- A "no search results" message is shown.
- The application does not crash.

**CO-SE-02** (TV: Yes, HTV: Yes, Signage: No)

Check that keyword search finds keyword-related results.

Pass criteria:

- Keyword search finds results related to the keyword in addition to those containing the keyword.

## Slideshow

**CO-SL-01** (TV: Yes, HTV: Yes, Signage: No)

Check that the slideshow transition time setting is applied properly.

Pass criteria:

- The slideshow transition time is applied properly.

**CO-SL-02** (TV: Yes, HTV: Yes, Signage: No)

Check that slideshow transition effects (such as fade, puzzle, or random) are applied properly.

Pass criteria:

- Slideshow transition effects are applied properly.

**CO-SL-03** (TV: Yes, HTV: Yes, Signage: No)

When a slideshow reaches the end, check that it repeats properly.

Pass criteria:

- The slideshow repeats from the beginning.
- The slideshow does not cause the application to crash.

**CO-SL-04** (TV: Yes, HTV: Yes, Signage: No)

When creating a slideshow from selected images or image categories, check that the selected images are shown.

Pass criteria:

- During image selection, the application does not crash.
- Only the selected images are included in the slideshow.

**CO-SL-05** (TV: Yes, HTV: Yes, Signage: No)

When launching a slideshow, check that all images can be loaded.

Pass criteria:

- All slideshow images can be loaded.

**CO-SL-06** (TV: Yes, HTV: Yes, Signage: No)

During a slideshow, check that the user can browse through the images using the arrow keys (or other assigned keys).

Pass criteria:

- Slideshow images can be browsed using the arrow keys (or other assigned keys).

## Sound

**CO-SO-01** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

If the application uses the Samsung OSD, after clicking various remote control keys (except the return, exit, and search keys), check that the volume and mute keys work properly.

Pass criteria:

- The sound bar displays the correct volume level.
- If mute is switched on, it stays on when entering or exiting the application.

**CO-SO-02** (TV: Yes, HTV: Yes, Signage: Yes)

Check that volume controls work properly in the application.

Pass criteria:

- The sound output is adjustable throughout an appropriate range.
- When the volume keys are clicked, mute is not switched on or off.

**CO-SO-03** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that running the application switches off the TV channel audio.

Pass criteria:

- While the application is running, the TV channel audio cannot be heard.

**CO-SO-04** (TV: Yes, HTV: Yes, Signage: Yes)

Switch mute on, then launch the application. Check that mute works properly in the application.

Pass criteria:

- Sound is muted.
- Only 1 copy of the mute UI is shown.
- While muted, when the application is closed, mute stays switched on.
- While muted, when the mute key or the volume keys are clicked, mute is switched off.

**CO-SO-05** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the mute and volume UIs are functional.

Pass criteria:

- The mute and volume keys are functional.
- The appropriate mute or volume UI is shown.

**CO-SO-06** (TV: Yes, HTV: Yes, Signage: Yes)

Check that mute is not unintentionally switched on when launching or closing the application.

Pass criteria:

- If mute is switched off, when the application is closed, mute stays switched off.

**CO-SO-07** (TV: Yes, HTV: Yes, Signage: Yes)

Launch the application, then switch mute on. Check that mute works properly.

Pass criteria:

- When the mute key or the volume keys are clicked, mute is switched off.
- While mute is switched on, when the application is closed, mute stays on and the mute UI is shown.

## UI

**CO-UI-01** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the application icon displays properly in Smart Hub or Apps panel.

Pass criteria:

- The icon is shown in Smart Hub properly.
- The icon and name do not overlap.
- The icon is the correct size.
- The icon is identical in Samsung Apps and in Smart Hub.
- The icon highlight is consistent with that of other application icons.
- Related Info: [App Icon](https://developer.samsung.com/SmartTV/design/app-icons-and-screenshots.html#app-icon)

**CO-UI-02** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that the help bar keys are shown in the correct order.

Pass criteria:

- The help bar keys are shown in the following order:
  - Color keys: Red (A), Green (B), Yellow (C), and Blue (D)
  - Playback control keys
  - Tools key
  - Arrow keys
  - Enter key
  - Return key

**CO-UI-03** (TV: Yes, HTV: Yes, Signage: No)

Hover the cursor over the application icon in the Smart Hub Apps Preview. Check that the preview panel and its deep links work properly.

Pass criteria:

- The preview tiles display properly.
- When a preview tile is clicked, the indicated content or detail page in the application launches directly.
- Related Info: [Smart Hub Preview](https://developer.samsung.com/SmartTV/develop/guides/smart-hub-preview/smart-hub-preview.html)

**CO-UI-04** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that list or content navigation using the arrow keys works properly.

Pass criteria:

- The focus can move between all items in a list.
- When the focus moves to the beginning or ending of a list or content, the arrow keys for directions in which it is not possible to navigate are deactivated.
- The focus does not disappear.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**CO-UI-05** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that UI elements do not move around unintentionally when remote control keys are clicked.

Pass criteria:

- The UI elements stay in place.

**CO-UI-06** (TV: Yes, HTV: Yes, Signage: Yes)

Check that focus can be moved to all selectable parts of the UI.

Pass criteria:

- Focus can be moved to all selectable parts of the UI.

**CO-UI-07** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

When entering and leaving the page multiple times, using the enter and return keys, check that the UI works properly.

Pass criteria:

- The UI is shown correctly.
- No error messages appear.
- The application does not crash, nor causes the device to lock up or reboot.

**CO-UI-08** (TV: Yes, HTV: Yes, Signage: Yes)

Check that all UI text, including special characters and symbols, is displayed properly.

Pass criteria:

- All UI text is displayed properly.
- Special characters and symbols are not corrupted.
- All HTML code is valid and rendered correctly.

**CO-UI-09** (TV: Yes, HTV: Yes, Signage: No)

When the arrow keys are clicked multiple times, check that the UI works properly.

Pass criteria:

- The UI is shown correctly.
- The UI elements do not unintentionally move around or overlap.
- The focus does not disappear.
- There is no double focus.
- The application does not crash, nor causes the device to lock up or reboot.

**CO-UI-10** (TV: Yes, HTV: Yes, Signage: No)

If the application has multiple category pages, check that the arrow keys navigate between the pages properly.

Pass criteria:

- All category pages can be selected.
- When a category is selected, the correct page is shown.

**CO-UI-11** (TV: Yes, HTV: Yes, Signage: Yes)

On pages with too much content to fit on 1 screen, check that the full content can be viewed using a scroll bar.

Pass criteria:

- The scroll bar is displayed properly.
- The scroll bar is functional.
- Related Info: [Position Indicators](https://developer.samsung.com/SmartTV/design/apps-screen.html#position-indicators)

**CO-UI-12** (TV: Yes, HTV: Yes, Signage: Yes)

Check that the control buttons on scroll bars are displayed properly.

Pass criteria:

- The control buttons on scroll bars are displayed properly.
- Related Info: [Position Indicators](https://developer.samsung.com/SmartTV/design/apps-screen.html#position-indicators)

**CO-UI-13** (TV: Yes, HTV: Yes, Signage: No)

Check that image thumbnails are displayed properly. If the media has no image, or the image is not supported, check that an alternative image is shown.

Pass criteria:

- Image thumbnails are displayed properly.
- If the media has no video image, or the image is not supported, an alternative image is shown.

## User Controls

**CO-US-01** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

In the application, check that all remote control keys work properly.

Pass criteria:

- In the application, all remote control keys function properly, including during media playback.
- If the remote control has a search key, clicking it closes the application and shows the search box on the TV channel screen.
For 2014 models, the search box is shown in the following locations:
  - On TVs: On the application screen
  - On BD players: On the main menu
  - On BD PVRs: On the DTV screen
- If there are keys which are not defined in the application description, they must not respond to clicks.
- The screen does not flicker when keys are clicked.
- While video playback is paused, skipping the video forward or backward does not cause double focus.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**CO-US-02** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

While loading or buffering media content, check that the remote control keys work properly.

Pass criteria:

- When the remote control keys are clicked, the application does not lock up the device or cause it to reboot.
- When the return key is clicked, the focus does not disappear.
- When the return key is clicked, the application goes back to the previous page.
- When the stop key is clicked, playback is stopped.
- When the return or stop key is clicked, the loading indicator disappears.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**CO-US-03** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that all help bar keys work properly.

Pass criteria:

- All help bar keys work as described.

**CO-US-04** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that the exit key works correctly.

Pass criteria:

- If a popup or the IME is open, clicking the exit key closes it.
- The exit key works during media playback.
- On an application page, clicking the exit key closes the application and shows the TV channel screen. The TV channel outputs normally.
- On BD players, clicking the exit key closes the application and shows the main menu.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**CO-US-05** (TV: Yes, HTV: Yes, Signage: Yes<br>(LFD only))

Check that the return key works according to the return key policy.

Pass criteria:

- If a popup is open, clicking the return key closes the popup.
- On an application page, clicking the return key goes to the previous page.
- On the application home page, clicking the return key closes the application and shows the Smart Hub.
- Since 2016 models, on the application home page, clicking the return key closes the application and shows the TV channel screen.
- Launch the application from the Samsung Apps screen. Clicking the return key closes the application and shows the Smart Hub.
- Related Info: [Terminating Applications](https://developer.samsung.com/SmartTV/develop/guides/fundamentals/terminating-applications.html)

**CO-US-06** (TV: Yes, HTV: Yes, Signage: No)

Check that the channel list, channel guide, and number keys work properly.

Pass criteria:

- When the channel list, channel guide, and number keys are clicked, unexpected behavior does not occur.
- If the number keys are assigned to actions in the application description, they work as described.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

**CO-US-07** (TV: Yes, HTV: Yes, Signage: No)

Check that the color (red, yellow, green, and blue) keys work as described in the application description.

Pass criteria:

- The color keys work as described in the application description.
- If the color keys are not assigned to actions, they do not respond to clicks.
- Related Info: [Remote Control](https://developer.samsung.com/SmartTV/develop/guides/user-interaction/remote-control.html)

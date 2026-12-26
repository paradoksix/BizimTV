---
kaynak: https://developer.samsung.com/smarttv/develop/faq/user-interaction.html
indirilme: 2026-12-26
---

# User Interaction Q&A

The following questions are related to user interaction features provided by a keyboard, mouse, or pointer.

FAQ Search Form

Search

Q1. How do I disable the pointer or mouse in my application?

To disable the pointer and mouse functionality in your application, make sure the "config.xml" file contains the following elements:

```
<tizen:setting pointing-device-support='disable'/>
<tizen:profile name="tv-samsung"/>
```

For more information, see [Mouse](../5-uygulama-gelistirme/mouse.md).

TV

HTV

#disable pointer

#disable mouse

Q2. Which keyboard keys must be mapped to remote control keys?

Even if your application does not support a keyboard, there are some hidden keys that work with a keyboard. The following hidden keys must be mapped to the remote control keys.

| Hidden Key | Remote Control Key | Hidden Key | Remote Control Key |
| --- | --- | --- | --- |
| Esc | Return | F5 | Smart Hub |
| Number Keys | Channel number | F6 | Source |
| Windows key | Menu | F7 | Channel List |
| Arrow keys | Move focus (cursor) | F8 | Volume Mute |
| Enter | Enter | F9 | Volume Down |
| F1 | Color Key A | F10 | Volume Up |
| F2 | Color Key B | F11 | Channel Down |
| F3 | Color Key C | F12 | Channel Up |
| F4 | Color Key D | Number pad input | Channel number |

Table 1: Hidden key mapping

TV

HTV

#key

#mapping

#remote control

Q3. Can I disable the keyboard?

No, it is not possible to disable the keyboard.

Since some keyboard keys have the same code as the remote controls key, they cannot be disabled. For other keyboard keys, implement a default action to make sure the application does not respond when they are pressed. For more information, see [Keyboard/IME](../5-uygulama-gelistirme/keyboardime.md).

TV

HTV

#disable keyboard

Q4. Can I register the "Exit" key to show the broadcast channel?

The Samsung policy requires that the "Exit" key allows the user to exit the application and return to Home immediately from anywhere within the application.

However, there is no Samsung API method that you can use to manually implement this behavior for the "Exit" key. To follow the policy, unregister the "Exit" key and do not handle it in your application. The key's default behavior implements the policy.

In contexts other than the "Exit" key click, you can close the application and all its content by calling the `getCurrentApplication().exit()` method. For example, a "Return" key click opens a popup with "Yes" and "No" buttons, and selecting the "Yes" button calls the `getCurrentApplication().exit()` method.

**Note**: Do not open a popup after the "Exit" key click. The "Exit" key click must immediately exit the application, and any other behavior causes your application to fail its certification checks.

TV

HTV

#exit key

#broadcast channel

Q5. Can the IME keyboard to be customized to show the number pad only?

To customize the IME to show the number pad only, in the `input` element, set the `type` attribute to `number`. This disables all the letter keys and prediction in the IME.

**Note**: On 2015 TV models, this works correctly. However, the 2016 and 2017 TV models do not show the IME correctly. The issue will be fixed in a future firmware release.

For more information on the IME, see [Keyboard/IME](../5-uygulama-gelistirme/keyboardime.md).

TV

HTV

#ime

#keyboard

#number pad

Q6. How do I block key navigation?

To block a key event, register the key:

```
tizen.tvinputdevice.registerKey(keys[i]);
```

The registration blocks the key's default functionality.

TV

HTV

#block

#key

Q7. How do I fix a non-functional "Home" or "Power" key?

If you register an event for a function key but do not add code to handle the event, the key no longer works. The default function of the key stops working when you register the key event in your application.

**Note**: Do not register keys that are supposed to be handled by the platform, and only register keys that the application uses.

TV

HTV

#smart hub

#power

#key

Q8. Can remote control keys be long-pressed?

Some Samsung TV remote control keys have separate functionalities for normal and long presses, while others only recognize a normal key press. For information on which keys support long presses, see [Remote Control](../5-uygulama-gelistirme/remote-control.md).

TV

HTV

#long press

#key

#remote control

Q9. Can I implement remote control special key functionalities in the TV Web browser?

No, it is not possible to make the remote control special keys, such as the color or playback control keys, work in the Web browser. The Web browser does not have access to the [Samsung Product](../5-uygulama-gelistirme/samsung-product-api-references.md) supported on Smart TV, [Samsung Product](https://developer.samsung.com/SmartTV/develop/api-references/samsung-product-api-references-htv.html?device=htv) supported on hospitality display, and [Tizen](../5-uygulama-gelistirme/tizen-web-device-api-references.md) APIs.

TV

HTV

#remote control

#special key

#color key

#playback control key

#web browser

Q10. Can I define the maximum input length for an HTML "input" element?

Yes. To set the maximum length for an `input` element, define the length in characters using the `maxlength` attribute.

TV

HTV

#html

#input element

#maximum length

Q11. What is the "Return" key policy?

From your application home screen, you can implement the "Return" key to terminate or hide the application. For more information, see [Terminating Applications](../5-uygulama-gelistirme/terminating-applications.md).

TV

HTV

#return key

#hide

#terminate

#policy

Q12. Which input characters does the Samsung IME support?

The Samsung IME supports the standard keyboard characters, such as upper and lower case letters, numbers, punctuation, and symbols.

TV

HTV

#input method editor

#input characters

Q13. What are the key codes for remote control and keyboard keys?

Each remote control key has [a key name and corresponding numerical code value](../5-uygulama-gelistirme/remote-control.md). Since `keyCode` values can differ depending on the TV model and platform version, it is recommended to implement key input using the key names whenever possible.

If you implement keyboard input, the keyboard keys also have [key codes](../5-uygulama-gelistirme/keyboardime.md).

TV

HTV

#remote control

#key codes

Q14. Why does the IME not work in the emulator? Is it only available when testing on an actual TV?

The IME does not display correctly in the emulator. This is a known issue.

TV

#input method editor

#emulator

Q15. When implementing application exit, what is the difference between the getCurrentApplication().exit() and getCurrentApplication().hide() methods?

The `getCurrentApplication().exit()` method of the [Application API](../5-uygulama-gelistirme/application-api.md) closes the application and all its content. For example, a "Return" key click opens a popup with "Yes" and "No" buttons, and selecting the "Yes" button calls the `getCurrentApplication().exit()` method. For more information, see [Terminating Applications](../5-uygulama-gelistirme/terminating-applications.md).

Use the `getCurrentApplication().hide()` method when you do not want to close the application, but only hide it in the background. For more information, see [Multitasking](../5-uygulama-gelistirme/multitasking.md).

TV

HTV

#return key

#hide

#exit

#application api

Q16. After a keyboard key is pressed, "input" elements do not work properly. How do I prevent this?

To avoid issues with keyboard key presses preventing HTML `input` elements from working properly, do not implement the `preventDefault()` method within your `keydown` and `keypress` event listeners.

TV

HTV

#html

#input element

#keyboard

#preventdefault

Q17. How do I implement pointer support?

The feature allows the user to move the mouse cursor by gesturing with the remote control. To enable pointer support in your application, [implement mouse support](../5-uygulama-gelistirme/mouse.md).

TV

HTV

#pointer

#gesture

#mouse

Q18. Can I implement an IME that handles events for letter keys from a USB keyboard?

No. Since `keyCode` values for keyboard keys can differ depending on the TV model and platform version, event handling for specific letter keys is not supported. For more information on handling keyboard and IME input, see [Keyboard/IME](../5-uygulama-gelistirme/keyboardime.md).

TV

HTV

#input method editor

#letter keys

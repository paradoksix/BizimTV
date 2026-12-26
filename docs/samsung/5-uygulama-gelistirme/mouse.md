---
kaynak: https://developer.samsung.com/smarttv/develop/guides/user-interaction/mouse.html
indirilme: 2026-12-26
---

# Mouse

This topic describes how your application can receive input from a mouse.

---

### Related Info

- [Mouse Events](https://www.w3.org/TR/DOM-Level-3-Events/#events-mouseevents)

---

The user can interact with your application using a connected mouse.

![Figure 1: Mouse](../gorseller/237fc3-mouse_01.webp)

**Note**: To enable / disable the mouse in your application, add the `pointing-device-support` setting key to the application's "config.xml" file:
```
<tizen:setting pointing-device-support='enable' />
<tizen:setting pointing-device-support='disable' />
```

If "pointing-device-support" is not defined, the default value is applied, depending on the device model:

| Feature |  | 2015 ~ 2020 | 2021 ~ |
| --- | --- | --- | --- |
| **Default Value**: |  | enable | disable |

Table 1: Pointing device support default value
For 2021 / 2022 models, the default value was changed to disable in July 2023.
If a mouse pointer is shown on your application and your application does not act according to mouse clicks, a serious defect will be reported when your application is verified by Samsung.

## Floating Menu

The Floating Menu functionality is provided in the form of an overlay menu to navigate and use functions of a remote control by using the mouse **right click**.
The `floating.navigation` metadata key was introduced starting from 2024 products (Tizen 8.0) to configure the Floating Menu.

- Enabling the Floating Menu:
  The Floating Menu is enabled by default. The `floating.navigation` metadata key does not need to be explicitly added to the application's "config.xml" to enable the Floating Menu.
- Disabling the Floating Menu:
  To disable the Floating Menu, the value of the `floating.navigation` metadata key must be set to `false`:

```
<tizen:metadata key="http://samsung.com/tv/metadata/floating.navigation" value="false"/>
```

#### Floating Menu Types:

Type 1: Basic floating menu

- This menu is used if the application supports both input from mouse (using `pointing-device-support='enable'`) and the Floating Menu with `floating.navigation='true'`.
- The following overlay menu appears when using the mouse right click.
  ![Figure 2: Basic floating menu](../gorseller/811bc0-mouse_02.png)

Type 2: Floating menu with D-pad for screen navigation

- This menu is used if the application does not support input from mouse (using `pointing-device-support='disable'`) but supports the Floating Menu with `floating.navigation='true'`.
- The following overway menu appears when using the mouse right click.
  ![Figure 3: Floating menu with D-pad](../gorseller/024130-mouse_03.png)
- The following pop-up appears when using the mouse left click.
  ![Figure 4: Supported floating menu toast pop-up](../gorseller/59dc47-floating-menu-supported-toast-pop-up.png)

## Handling Mouse Events

The supported mouse events are described in the [W3C Mouse Events](https://www.w3.org/TR/DOM-Level-3-Events/#events-mouseevents).

To receive notifications for mouse events, for example, the `click` event:

1. Create a listener for the `click` event. The listener is notified each time the element is clicked.

   ```
   <div id='button' ... onclick='handleKeyClick();'> ... </div>
   ```

   or

   ```
   document.getElementById('button').addEventListener('click', handleKeyClick);
   ```
2. Define the listener:

   ```
   function handleKeyClick () {
   // Something you want to do
   ...
   }
   ```

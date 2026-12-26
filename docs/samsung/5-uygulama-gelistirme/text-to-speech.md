---
kaynak: https://developer.samsung.com/smarttv/develop/guides/fundamentals/text-to-speech.html
indirilme: 2026-12-26
---

# Text To Speech

This topic describes how you can optimize your application for the Samsung TV text-to-speech (TTS) voice guide feature. The TTS feature is helpful for users with visual limitations, since they can have difficulty using textual on-screen TV features.

---

### Related Info

- [Accessible Rich Internet Applications (WAI-ARIA)](https://www.w3.org/TR/wai-aria-1.1/)

---

Samsung TVs support the accessibility toolkit (ATK) as part of the Web engine. If the user has activated the voice guide feature, the text-to-speech (TTS) engine can read HTML elements on the application screen.

**Note**: Not all TV models support the voice guide feature.

To support the voice guide feature in your application, you must set automatic focus to an HTML element when the application is launched. To do so, set the `autofocus` attribute on one of the application’s UI elements.

Example:

```
<button type="button" autofocus>Click Me!</button>
```

Referral link: https://www.w3schools.com/tags/att_autofocus.asp

**Note**: This API must be used, otherwise, the voice guide will behave unexpectedly when launching the web application.

To test the voice guide feature:

1. On the TV, select "Settings > General & Privacy > Accessibility > Voice Guide Settings > Voice Guide > On."
2. Use the remote control to move focus to an application screen element.
   The voice guide reads the content inside the focused HTML element, including its child elements. For example:
   - In the following example, the voice guide says: "TTS Test".
     ```
     <div id="test" tabindex="-1" >TTS Test</div>
     ```
     ```
     document.getElementById("test").focus(); // javascript
     // OR
     $("#test").focus(); // jQuery
     ```
   - In the following example, the voice guide says: "TTS Test, Second Element".
     ```
     <div id="test" tabindex="-1" >
       TTS Test
       <div> Second Element.</div>
     </div>
     ```
     ```
     document.getElementById("test").focus(); // javascript
     ```

The voice guide ignores elements hidden using the `display: none` property.

## Implementing Roles and Descriptions

You can support more complex voice guide functionality by implementing roles and descriptions based on the [WAI-ARIA (Web Accessibility Initiative - Accessible Rich Internet Applications)](https://www.w3.org/TR/wai-aria-1.1/) standard for Web content accessibility.

By default, the voice guide reads content in the focused HTML element in the following order:

1. Name
   The element name and description are calculated using the rules defined in [Accessible Name and Description Computation](https://www.w3.org/TR/html-aam-1.0/#accessible-name-and-description-computation), although older Web engines do not follow the specification completely.
2. Role
   To inform the TTS engine that an HTML element has description information, define a role for the element using the [ARIA role attributes](#ARIA-Role-Attribute-Support). If an HTML element does not have a defined role attribute, the Web engine maps a role to it based on the W3C standard [HTML Element Role Mappings](https://www.w3.org/TR/html-aam-1.0/#html-element-role-mappings).
3. Description
   Additional information to be read by the voice guide can be implemented using [ARIA states and properties](#ARIA-State-and-Property-Attribute-Support).

## Inferring Names for HTML Elements

If an HTML element does not have a defined name or label, the Web engine can [calculate a name](https://www.w3.org/TR/wai-aria-1.1/#namecalculation) from the element content, if the defined role supports it. Only some roles support [calculating a name from content](https://www.w3.org/TR/wai-aria-1.1/#namefromcontent).

The following examples show how an HTML element can be assigned a name from its content:

- In the following code, the outer `<div>` element does not have a role defined. The voice guide says: "Section".

  ```
  <div id="thumb:0" class="homeThumb" tabindex="2000" style="cursor: pointer;">
    <div class="thumbImage"><img id="thumb:img:0" src="http://network.wwe.com/assets/images/1/7/8/263558178/cuts/215x121/cut.jpg" class="thumbImage"></div>
    <div class="thumbRule"></div>
    <div class="thumbTitle">FEATURED</div>
    <!--%-->
  </div>
  ```
- In the following code, the "button" role is defined for the outer `<div>` element. Since the "button" role supports name from content, the voice guide says: "Featured button".

  ```
  <div id="thumb:0" class="homeThumb" tabindex="2000" style="cursor: pointer;" role="button">
    <div class="thumbImage"><img id="thumb:img:0" src="http://network.wwe.com/assets/images/1/7/8/263558178/cuts/215x121/cut.jpg" class="thumbImage"></div>
    <div class="thumbRule"></div>
    <div class="thumbTitle">FEATURED</div>
    <!--%-->
  </div>
  ```
- For compatibility with older TV Web engines that do not fully support the W3C specification, since Tizen 3.0, you can define an empty `role` attribute (`role=""`). The voice guide calculates the element name from the content, and does not say a role name. In the following code, the voice guide says: "Featured".

  ```
  <div id="thumb:0" class="homeThumb" tabindex="2000" style="cursor: pointer;" role="">
    <div class="thumbImage"><img id="thumb:img:0" src="http://network.wwe.com/assets/images/1/7/8/263558178/cuts/215x121/cut.jpg" class="thumbImage"></div>
    <div class="thumbRule"></div>
    <div class="thumbTitle">FEATURED</div>
    <!--%-->
  </div>
  ```

## Making Elements Focusable

Some HTML elements cannot be focused. To make the element focusable, implement the `tabindex` attribute:

In the following example, the voice guide says: "Aria Test, menuitem, this is the aria label".

```
<div id="test" tabindex="-1" role="menuitem" aria-label ="this is the aria label">
  Aria Test
</div>
```
```
document.getElementById("test").focus(); // javascrip
```

**Note**: If you assign the value "-1" to the `tabindex` attribute, the element can only be focused using JavaScript, and not with the "Tab" key. If you want to implement sequential navigation with the "Tab" key, the `tabindex` attribute must have a positive value. Since there is no "Tab" key on a remote control, you must consider how to implement focus movement.

The following popup window uses the `tabindex` attribute to make the button focusable with JavaScript. When the button in the popup has focus, the voice guide says: "Error Message title, Lorem ipsum dolor sit amet, consectetur adipisicing elit, Button Text, select to close".

```
<div id="popup" class="popup">
  <div id="popupTitle" class="title">
    Error Message title </div>
  <div id="popupText" class="text">
    Lorem ipsum dolor sit amet, consectetur adipisicing elit.
  </div>
  <div id="popupButton" role="button" tabindex="-1" class="button">
    <div aria-labelledby="popupTitle popupText"></div>
    <div class="">Button Text</div>
    <div aria-label=", select to close."></div>
  </div>
</div>
```
```
document.getElementById("popupButton").focus(); // javascript
```

![Figure 1: Popup window](../gorseller/0de74a-1-8.png)

## Monitoring Voice Guide Status

In general, you do not need to implement additional code to handle enabling and disabling the voice guide in your application, since it is handled with the TV menu setting. However, you can check whether the voice guide is enabled.

To check whether the voice guide is enabled, use the `getMenuValue()` method with the `TvInfoMenuKey.VOICE_GUIDE_KEY` property:

```
// Returns "true" if voice guide is enabled
webapis.tvinfo.getMenuValue(webapis.tvinfo.TvInfoMenuKey.VOICE_GUIDE_KEY);
```

To be notified when the voice guide is switched on or off:

```
var listenerId = '';
var onChange = function() {
  // Gets true or false status
  webapis.tvinfo.getMenuValue(webapis.tvinfo.TvInfoMenuKey.VOICE_GUIDE_KEY);
};
try {
  listenerId = webapis.tvinfo.addCaptionChangeListener(webapis.tvinfo.TvInfoMenuKey.VOICE_GUIDE_KEY, onChange);
  console.log("listener id = " + listenerId);
} catch (error) {
  console.log(" error code = " , error);
}
```

## ARIA Role Attribute Support

This section describes the support for various ARIA role attributes and their behavior, as implemented in NVDA for Windows® computers and on Tizen. The behavior descriptions are based on the example scenarios provided.

For the complete list of roles, see [Definition of Roles](https://www.w3.org/TR/wai-aria-1.1/#role_definitions).

**Note**:

Since [landmark navigation](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/landmarks/index.html) is not supported on Samsung TVs, the following roles are not supported:

- [banner](https://www.w3.org/TR/wai-aria/#banner)
- [complementary](https://www.w3.org/TR/wai-aria/#complementary)
- [contentinfo](https://www.w3.org/TR/wai-aria/#contentinfo)
- [form](https://www.w3.org/TR/wai-aria/#form)
- [main](https://www.w3.org/TR/wai-aria/#main)
- [navigation](https://www.w3.org/TR/wai-aria/#navigation)
- [region](https://www.w3.org/TR/wai-aria/#region)
- [search](https://www.w3.org/TR/wai-aria/#search)

- [alert](https://www.w3.org/TR/wai-aria/#alert)

  Example scenario: [Alert Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/alert/index.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Click "Trigger Alert".<br>An alert message appears. NVDA reads the alert message text. |
| Tizen | **Tizen 4.0:**<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0:**<br>• Limited support. Do not use.<br>**Tizen 2.4:**<br>• Not supported. The alert message is not read. |

  Table 1: "alert" attribute behavior
- [alertdialog](https://www.w3.org/TR/wai-aria/#alertdialog)

  Example scenario: [Using WAI-ARIA role="alertdialog" to Identify Errors](http://pauljadam.com/demos/aria-role-alertdialog.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>Click "Trigger Alertdialog".<br>• A dialog box appears, with focus on the "Save and Continue" button. NVDA reads the dialog box text. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as the reference implementation, but the voice guide does not read the dialog box text. It only says: "Save and Continue button".<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 2: "alertdialog" attribute behavior
- [application](https://www.w3.org/TR/wai-aria/#application)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the input field.<br>NVDA says: "Guess a number between 1 and 10, editable, blank". |
| Tizen | **Tizen 4.0**:<br>• Not supported. The voice guide says: "Guess a number between 1 and 10, entry, editable". Because there is no browsing mode, all standard input events go through to the Web application.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. The voice guide says: "Guess a number between 1 and 10, entry, press OK button to edit". Because there is no browsing mode, all standard input events go through to the Web application. |

  Table 3: "application" attribute behavior
- [article](https://www.w3.org/TR/wai-aria/#article)

  Example scenario: [Recommended Restaurants](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/feed/feedDisplay.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• To move focus to the next article, press the "Page Down" key.<br>• To move focus to the previous article, press the "Page Up" key.<br>• To move focus to the last focusable element in the feed, press "Ctrl+End".<br>• To move focus to the first focusable element in the feed, press "Ctrl+Home". |
| Tizen | **Tizen 4.0**:<br>• Not supported. The voice guide does not intercept key events or change the browsing mode.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 4: "article" attribute behavior
- [button](https://www.w3.org/TR/wai-aria/#button)

  Example scenario: [Button Examples](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/button/button.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "Print Page".<br>NVDA says: "Print Page button".<br>• Move focus to "Mute".<br>NVDA says: "Mute button, not pressed".<br>• Toggle the button state by pressing "Spacebar" or "Enter".<br>NVDA reads the button state ("pressed" or "not pressed"). |
| Tizen | **Tizen 4.0**:<br>• When "Print Page" has focus, the voice guide says: "Print Page button".<br>• When "Mute" has focus, the voice guide says: "Mute, off".<br>• When the button state is changed, the voice guide does not read the button state.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 5: "button" attribute behavior
- [checkbox](https://www.w3.org/TR/wai-aria/#checkbox)

  Example scenario: [Checkbox Example (Mixed-State)](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/checkbox/checkbox-2/checkbox-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the "Lettuce" checkbox.<br>NVDA says: "Lettuce checkbox, not checked".<br>• Move focus to the "Tomato" checkbox.<br>NVDA says: "Tomato checkbox, checked".<br>• Toggle the checkbox state by pressing "Spacebar" or "Enter".<br>NVDA reads the checkbox state ("checked" or "not checked"). |
| Tizen | **Tizen 4.0**:<br>• When the "Lettuce" checkbox has focus, the voice guide says: "Lettuce, not selected".<br>• When the "Tomato" checkbox has focus, the voice guide says: "Tomato, selected".<br>• When the checkbox state is changed, the voice guide does not read the checkbox state.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 6: "checkbox" attribute behavior
- [combobox](https://www.w3.org/TR/wai-aria/#combobox)

  Example scenario: [Legacy ARIA 1.0 Combobox With Both List and Inline Autocomplete Example](https://www.w3.org/TR/wai-aria-practices/examples/combobox/aria1.0pattern/combobox-autocomplete-both.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the "State" combo box.<br>NVDA says: "State combo box, autocomplete, editable, blank".<br>• Press the "Down" arrow key.<br>The drop-down list appears, with the first descendant activated. NVDA reads the active descendant and the edit box value: "Alabama, 1 of 56. State combobox, autocomplete, editable, Alabama". |
| Tizen | **Tizen 4.0**:<br>• When the "State" combo box has focus, the voice guide says: "State drop-down list, showing 0 item".<br>• When the drop-down list appears, the first descendant is activated, and the voice guide reads: "Alabama". Since sequential navigation with the "Tab" key is not supported on TVs, navigate between list items with the "Up" and "Down" arrow keys.<br>• To select an item from the list, click the remote control "Done" key, and use the "Left" or "Right" arrow key to move focus away from the combo box.<br>**Tizen 3.0**:<br>• When the combo box has focus, the IME appears with focus. The voice guide reads the IME input.<br>**Tizen 2.4**:<br>• When the "State" combo box has focus, the voice guide says: "State drop-down list, press OK button to open the menu". Instead of showing the drop-down list, clicking the remote control "OK" key opens the IME.<br>• Clicking the "Down" arrow key navigates out of the combo box.<br>• When focus is on the combo box open button, clicking "OK" shows the drop-down list and focus moves to the combo box. However, clicking any arrow key moves focus away from the combo box. |

  Table 7: "combobox" attribute behavior
- [dialog](https://www.w3.org/TR/wai-aria/#dialog)

  Example scenario: [Modal Dialog Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/dialog-modal/dialog.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Click "Add Delivery Address".<br>A dialog box appears, with focus on the "Street" field. NVDA reads the dialog box title and the entry field title. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as the reference implementation, but the voice guide does not read the dialog box title.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 8: "dialog" attribute behavior

- [grid](https://www.w3.org/TR/wai-aria/#grid) and [grid-cell](https://www.w3.org/TR/wai-aria/#grid-cell)

  Example scenario: [Layout Grid Examples](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/grid/LayoutGrids.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• In "Example 1: Simple List of Links", move focus to the first grid item.<br>NVDA says: "Related Documents, table with 1 row and 6 columns". |
| Tizen | **Tizen 4.0**:<br>• When a grid item has focus, the voice guide only reads the grid item content.<br>• To navigate within the grid, use the arrow keys. However, JavaScript consumes the arrow key events, so you must consider how to implement navigating away from the grid.<br>• Within the Web browser, navigation between grid items can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>• Because `grid` is a composite UI element, and there is no "Tab" key on a remote control, you must consider how to implement focus movement to descendants.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. When a grid item has focus, the voice guide only reads the grid item content. |

  Table 9: "grid" and "gridcell" attribute behavior
- [img](https://www.w3.org/TR/wai-aria/#img)
  Example scenario:

  ```
  <div class="sprite card_icons amex" tabindex="0" role="img" aria-label="American Express"></div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the image.<br>NVDA says: "American Express, graphic". |
| Tizen | **Tizen 4.0**:<br>• The voice guide says: "American Express, image".<br>**Tizen 3.0**:<br>• The voice guide says: "Image, American Express".<br>**Tizen 2.4**:<br>• The voice guide says: "Image". |

  Table 10: "img" attribute behavior
- [link](https://www.w3.org/TR/wai-aria/#link)

  Example scenario: [ARIA Example: link role](https://www.w3.org/TR/2016/WD-wai-aria-practices-1.1-20161214/examples/link/link.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to each example link.<br>NVDA says: "W3C website, link". |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 2.4**:<br>• Same behavior as in the reference implementation. |

  Table 11: "link" attribute behavior
- [list](https://www.w3.org/TR/wai-aria/#list) and [listitem](https://www.w3.org/TR/wai-aria/#listitem)

  Example scenario:

  ```
  <div class="list" role="list">
    <div tabindex="0" role="listitem">first item</div>
    <div tabindex="0" role="listitem">second item</div>
    <div tabindex="0" role="listitem">third item</div>
  </div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the list element.<br>NVDA reads all the descendent list items.<br>• Move focus to a list item.<br>NVDA reads the list item.<br>Note: To make a list element focusable, you must assign a `tabindex` attribute to it. |
| Tizen | **Tizen 4.0**:<br>• When focus is on the list element, the voice guide does not read the descendent list items.<br>• When a list item has focus, the voice guide reads the list item.<br>• To make a list element focusable, you must assign a `tabindex` attribute to it.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Focus can be moved to the list element. The voice guide treats the list and its items as static text. |

  Table 12: "list" and "listitem" attribute behavior
- [listbox](https://www.w3.org/TR/wai-aria/#listbox)

  Example scenario: [Listbox Example](https://www.w3.org/TR/2017/WD-wai-aria-practices-1.1-20170628/examples/listbox/listbox.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Within the list box, when navigating or selecting items, `aria-activedescendant` changes to the currently-focused item, but DOM focus stays on the list box element. |
| Tizen | **Tizen 4.0**:<br>• To navigate within the list box, use the arrow keys. However, JavaScript consumes the arrow key events, so you must consider how to implement navigating away from the list box.<br>• In "Example 2: Multi-Select Listbox", clicking "OK" does not change the checkbox state.<br>• Within the Web browser, navigation between list items can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>• Because `listbox` is a composite UI element, and there is no "Tab" key on a remote control, you must consider how to implement focus movement to descendants.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. Focus moves only to the static text element. |

  Table 13: "listbox" attribute behavior
- [log](https://www.w3.org/TR/wai-aria/#log)

  Example scenario: [Live Regions](https://howlowck.github.io/ARIA-Demo/pages/live-regions.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Click "Start".<br>Whenever the live region text changes, NVDA reads the text. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as the reference implementation, but only assertive mode is supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. When the live region text changes, the voice guide reads the text, but says: "Block". |

  Table 14: "log" attribute behavior
- [marquee](https://www.w3.org/TR/wai-aria/#marquee)

  No information.
- [math](https://www.w3.org/TR/wai-aria/#math)

  Example scenario:

  ```
  <div tabindex="0" role="math" aria-label="6 divided by 4 equals 1.5"> \frac{6}{4}=1.5 </div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the math element.<br>NVDA reads the text defined in the `aria-label` attribute. The role name is not read. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 2.4**:<br>• Same behavior as in the reference implementation. |

  Table 15: "math" attribute behavior
- [menu](https://www.w3.org/TR/wai-aria/#menu), [menubar](https://www.w3.org/TR/wai-aria/#menubar), and [menuitem](https://www.w3.org/TR/wai-aria/#menuitem)

  Example scenario: [Navigation Menubar Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/menubar/menubar-1/menubar-1.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "About".<br>NVDA says: "About menu, 1 of 1".<br>• To open the menu, press the "Down" arrow key.<br>• Move focus to "Facts".<br>NVDA says: "Facts sub-menu, 1 of 1".<br>Note: Focus cannot be moved away from the menu using the arrow keys. |
| Tizen | **Tizen 4.0**:<br>• When "About" has focus, the voice guide reads: "About".<br>• To unfold a menu, click "OK" or use the arrow keys.<br>• JavaScript consumes the arrow key events, so you must consider how to implement navigating away from the menu.<br>• Within the Web browser, navigation between menu items can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>• Because menu and menubar are composite UI elements, and there is no "Tab" key on a remote control, you must consider how to implement focus movement to descendants.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• When "About" has focus, the menu unfolds, and the voice guide says: "About menu".<br>• When "Facts" has focus, the sub-menu unfolds, and the voice guide says: "Facts menu".<br>• When focus is moved away from the menu using the arrow keys, the menu does not fold. |

  Table 16: "menu", "menubar, and "menuitem" attribute behavior
- [menuitemcheckbox](https://www.w3.org/TR/wai-aria/#menuitemcheckbox) and [menuitemradio](https://www.w3.org/TR/wai-aria/#menuitemradio)

  Example scenario: [Editor Menubar Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/menubar/menubar-2/menubar-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "Font".<br>NVDA says: "Font sub-menu, 1 of 1".<br>• To open the menu, press the "Spacebar" or "Down" arrow key.<br>• Move focus to "Sans-serif".<br>NVDA says: "Sans-serif radio menu item, checked, 1 of 4".<br>• Move focus to "Serif".<br>NVDA says: "Serif radio menu item, 2 of 4".<br>• To change a menu item checked state, press "Spacebar" or "Enter".<br>• To fold a menu, press "Enter".<br>Note: Focus cannot be moved away from the menu using the arrow keys. |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• When "Font" has focus, the sub-menu opens. The voice guide says "font menu item".<br>• When "Sans-serif" has focus, the voice guide reads "sans-serif radio menu item".<br>• The menu item checked state is not read. |

  Table 17: "menuitemcheckbox" and "menuitemradio" attribute behavior
- [none](https://www.w3.org/TR/wai-aria/#none) and [presentation](https://www.w3.org/TR/wai-aria/#presentation)

  Example scenario:

  ```
  <div>
  <p role="none"> This is paragraph text. Role of "none" is set on this text. </p>
  </div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• The semantics of the element are not mapped to the accessibility engine. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 2.4**:<br>• Same behavior as in the reference implementation. |

  Table 18: "none" and "presentation" attribute behavior
- [note](https://www.w3.org/TR/wai-aria/#note)

  Not supported.
- [option](https://www.w3.org/TR/wai-aria/#option)

  Example scenario: [Listbox Example](https://www.w3.org/TR/2017/WD-wai-aria-practices-1.1-20170628/examples/listbox/listbox.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to a selected list box item.<br>NVDA says: "Checked, `<item name>`".<br>• Move focus to an unselected list box item.<br>NVDA says: "`<item name>`, not selected". |
| Tizen | **Tizen 4.0**:<br>• Not supported. The voice guide does not read the item selection state.<br>**Tizen 3.0**:<br>• Not supported. The voice guide does not read the item selection state.<br>**Tizen 2.4**:<br>• Not supported. The voice guide does not read the item selection state, and focus is on the static text element. |

  Table 19: "option" attribute behavior
- [progressbar](https://www.w3.org/TR/wai-aria/#progressbar)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Click "Start Example".<br>• The increasing progress bar value is represented by a tone at increasing pitch.<br>• Move focus to an unselected list box item.<br>NVDA says: "`<item name>`, not selected". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 20: "progressbar" attribute behavior
- [radio](https://www.w3.org/TR/wai-aria/#radio) and [radiogroup](https://www.w3.org/TR/wai-aria/#radiogroup)

  Example scenario: [ARIA radiogroup and radio Example](https://www.w3.org/TR/2016/WD-wai-aria-practices-1.1-20160317/examples/radio/radio.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the radio group.<br>• To navigate between the radio items, use the arrow keys.<br>• When a radio item has focus, it is selected. When "Regular crust" is selected, NVDA says: "Pizza Crust group, Regular crust radio button, checked, 1 of 3".<br>Note: Focus cannot be moved away from the radio group using the arrow keys. |
| Tizen | **Tizen 4.0**:<br>• To navigate between the radio items, use the arrow keys.<br>• When a radio item has focus, it is selected. However, JavaScript consumes the arrow key events, so you must consider how to implement navigating away from the radio group.<br>• When "Regular crust" is selected, the voice guide says: "Regular crust selected".<br>• Within the Web browser, navigation between list items can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>• Because `radiogroup` is a composite UI element, and there is no "Tab" key on a remote control, you must consider how to implement focus movement to descendants.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• When "Regular crust" has focus, the voice guide says: "Regular crust not selected, radio button".<br>• Moving focus to a radio item with the arrow keys does not select the item.<br>• Focus can be moved away from the radio group using the arrow keys. |

  Table 21: "radio" attribute behavior
- [row](https://www.w3.org/TR/wai-aria/#row), [rowgroup](https://www.w3.org/TR/wai-aria/#rowgroup), [columnheader](https://www.w3.org/TR/wai-aria/#columnheader), and [rowheader](https://www.w3.org/TR/wai-aria/#rowheader)

  Example scenario: [Layout Grid Examples](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/grid/LayoutGrids.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• See [grid](#grid) behavior. |
| Tizen | **Tizen 4.0**:<br>• See [grid](#grid) behavior.<br>**Tizen 3.0**:<br>• See [grid](#grid) behavior.<br>**Tizen 2.4**:<br>• See [grid](#grid) behavior. |

  Table 22: "row", "rowgroup", "columnheader", and "rowheader" attribute behavior
- [scrollbar](https://www.w3.org/TR/wai-aria/#scrollbar)

  Example scenario: [Scrollable Listbox Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/listbox/listbox-scrollable.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "Neptunium".<br>NVDA says: "Neptunium, not selected, 1 of 24".<br>• To navigate through the list box items, use the arrow keys.<br>• The scrollbar moves as list items become visible.<br>Note: Focus cannot be moved away from the list box using the arrow keys. |
| Tizen | **Tizen 4.0**:<br>• To navigate through the list box items, use the arrow keys.<br>• The scrollbar moves as list items become visible.<br>• Since there is no "Tab" key on the remote control, and JavaScript consumes the arrow key events, you must consider how to implement navigating away from the menu.<br>• Within the Web browser, arrow key navigation can have unintended behavior, since JavaScript uses the key clicks to navigate the list, while the TV uses the key clicks to move focus.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• When "Neptunium" has focus, the focus is on the static text, and the voice guide says: "Neptunium".<br>• To navigate through the list box items, use the arrow keys.<br>• The scrollbar moves as list items become visible.<br>• Focus can be moved away from the list box using the arrow keys. |

  Table 23: "scrollbar" attribute behavior
- [searchbox](https://www.w3.org/TR/wai-aria/#searchbox)

  Not supported.
- [slider](https://www.w3.org/TR/wai-aria/#slider)

  Example scenario: [Slider Examples with aria-orientation and aria-valuetext](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/slider/slider-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the slider.<br>• To move the slider, use the arrow keys.<br>NVDA reads the slider value. |
| Tizen | **Tizen 4.0**:<br>• When the slider is moved, the voice guide does not read the slider value or the `aria-valuetext` value.<br>• Since there is no "Tab" key on the remote control, and JavaScript consumes the arrow key events, you must consider how to implement navigating away from the slider.<br>• Within the Web browser, arrow key navigation can have unintended behavior, since JavaScript uses the key clicks to move the slider, while the TV uses the key clicks to move focus.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• The arrow keys do not move the slider.<br>• The voice guide does not read the slider `aria-valuetext` value. |

  Table 24: "slider" attribute behavior
- [spinbutton](https://www.w3.org/TR/wai-aria/#spinbutton)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the spin button.<br>• To change the spin button value, use the arrow keys.<br>NVDA reads the spin button value.<br>Note: Focus cannot be moved away from the spin button using the arrow keys. |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>• Since there is no "Tab" key on the remote control, and JavaScript consumes the arrow key events, you must consider how to implement navigating to and from the spin button.<br>• When the spin button value is changed, the voice guide does not read the value.<br>• Within the Web browser, arrow key navigation can have unintended behavior, since JavaScript uses the key clicks to change the spin button value, while the TV uses the key clicks to move focus.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. Instead of changing the spin button value, the arrow keys move focus away from the spin button. |

  Table 25: "spinbutton" attribute behavior
- [status](https://www.w3.org/TR/wai-aria/#status)

  No information.
- [switch](https://www.w3.org/TR/wai-aria/#switch)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the switch button.<br>• To toggle the switch, press "Spacebar" or "Enter".<br>NVDA says the switch state. |
| Tizen | **Tizen 4.0**:<br>• Not supported. When the switch state is changed, the voice guide does not read it.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. Focus moves to the static "On" and "Off" text, and the switch cannot be toggled. |

  Table 26: "switch" attribute behavior
- [tab](https://www.w3.org/TR/wai-aria/#tab), [tablist](https://www.w3.org/TR/wai-aria/#tablist), and [tabpanel](https://www.w3.org/TR/wai-aria/#tabpanel)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "Crust".<br>NVDA says: "Crust tab, selected, 1 of 4".<br>• To move focus to the tab content, press the "Tab" key. |
| Tizen | **Tizen 4.0**:<br>• When "Crust" has focus, the voice guide does not read the role. The voice guide says: "Crust".<br>• Since there is no "Tab" key on the remote control, and JavaScript consumes the arrow key events, you must consider how to implement navigating away from the tab header.<br>• Within the Web browser, arrow key navigation can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Arrow key navigation can have unintended behavior, such as focus moving twice when the arrow key is clicked once. |

  Table 27: "tab", "tablist", and "tabpanel" attribute behavior
- [table](https://www.w3.org/TR/wai-aria/#table) and [cell](https://www.w3.org/TR/wai-aria/#cell)

  Example scenario: [NVDA Practice: Tables](https://webaim.org/articles/nvda/tables.htm)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• The table is static and interactable, but focus cannot be moved to it with the "Tab" key. To move to the next table, press "T".<br>• To move between cells, use "Ctrl+Alt+arrow". |
| Tizen | **Tizen 4.0**:<br>• The table is static and interactable, but focus cannot be moved to it.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• To move to static table text, use the arrow keys. The voice guide only reads the focused static text. |

  Table 28: "table" and "cell" attribute behavior
- [textbox](https://www.w3.org/TR/wai-aria/#textbox)

  Example scenario: [ARIA Textbox](https://labs.levelaccess.com/index.php/ARIA_Textbox)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to the "Aria Example" text box.<br>NVDA says: "Aria Example editable, multiline". |
| Tizen | **Tizen 4.0**:<br>• When the text box has focus, the voice guide says: "Aria Example entry, editable". The multiline state is not read.<br>**Tizen 3.0**:<br>• When the text box has focus, the IME appears and the voice guide reads the IME input.<br>**Tizen 2.4**:<br>• When the text box has focus, the voice guide says: "Aria Example entry, press OK button to edit". The multiline state is not read. |

  Table 29. "textbox" attribute behavior
- [term](https://www.w3.org/TR/wai-aria/#term)

  Not supported.
- [timer](https://www.w3.org/TR/wai-aria/#timer)

  No information.
- [toolbar](https://www.w3.org/TR/wai-aria/#toolbar)

  Example scenario: [Toolbar Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/toolbar/toolbar.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to "Tool 1".<br>NVDA says: "Toolbar, Tool 1 button".<br>NVDA can have issues navigating through toolbar descendants. |
| Tizen | **Tizen 4.0**:<br>• The voice guide does not read the toolbar information. When "Tool 1" has focus, the voice guide says: "Tool 1 button".<br>• Within the Web browser, navigation between toolbar items can have unintended behavior, such as focus moving twice when the arrow key is clicked once.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• The voice guide does not read the toolbar information. When "Tool 1" has focus, the voice guide says: "Tool 1 button". |

  Table 30: "toolbar" attribute behavior
- [tooltip](https://www.w3.org/TR/wai-aria/#tooltip)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• Move focus to an input element.<br>NVDA reads the tooltip text. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• When an input element has focus, the IME appears and the voice guide reads the IME input.<br>**Tizen 2.4**:<br>• Same behavior as in the reference implementation. |

  Table 31: "tooltip" attribute behavior
- [tree](https://www.w3.org/TR/wai-aria/#tree), [treegrid](https://www.w3.org/TR/wai-aria/#treegrid), and [treeitem](https://www.w3.org/TR/wai-aria/#treeitem)

| Implementation | Behavior |
| --- | --- |
| Reference | **NVDA in Google Chrome™**:<br>• To navigate between visible tree items, use the "Up" and "Down" arrow keys.<br>• NVDA says the item name, its state (expanded or collapsed, if applicable), and its position in the tree (for example, "1 of 6").<br>• To navigate between tree levels:<br>◦ To expand the currently-selected parent node, press the "Right" arrow key.<br>◦ Focus moves to the first child item.<br>◦ To collapse the currently-selected parent node, press the "Left" arrow key.<br>◦ Focus moves to the previous parent node, if possible.<br>◦ To expand or collapse the currently-selected parent node, press "Enter".<br>◦ NVDA says the node state (expanded or collapsed).<br>• To select the root parent node in the tree, press "Home".<br>• To select the last visible node in the tree, press "End".<br>• To navigate away from the tree, press the "Tab" key. |
| Tizen | **Tizen 4.0**:<br>• The voice guide reads the node state, but when the node state changes, the voice guide does not read the updated state.<br>• The voice guide does not read the item position.<br>• Since there is no "Tab" key on the remote control, and JavaScript consumes the arrow key events, you must consider how to implement navigating away from the menu.<br>• Within the Web browser, arrow key navigation can have unintended behavior, since JavaScript uses the key clicks to navigate the list, while the TV uses the key clicks to move focus.<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. Because the arrow keys move focus to the static text, tree nodes cannot be expanded or collapsed.<br>• The voice guide does not read the node state or item position. |

  Table 32: "tree", "treegrid", and "treeitem" attribute behavior

## ARIA State and Property Attribute Support

This section describes the support for various ARIA state and property attributes and their behavior, as implemented in JAWS for Windows® computers and on Tizen. The behavior descriptions are based on the example scenarios provided.

- [aria-activedescendant](https://www.w3.org/TR/wai-aria/#aria-activedescendant)

  Example scenario: [Radio Group Example Using aria-activedescendant](https://www.w3.org/TR/wai-aria-practices/examples/radio/radio-2/radio-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• To move focus to the radio group, press the "Tab" key.<br>• If no item is selected and the focus moves to the group, the first item receives focus. If an item is already selected and the focus moves to the group, the selected item receives focus, and pressing the "Tab" key again moves focus to the first item in the group.<br>• When the "Deep dish" item has focus, JAWS says: "Pizza Crust, Deep dish radio button checked" (or "not checked"). |
| Tizen | **Tizen 4.0**:<br>• Same behavior as the reference implementation, but since there is no "Tab" key on a remote control, you must consider how to implement focus movement.<br>• When the "Deep dish" item has focus, the voice guide says: "Deep dish selected" (or "not selected").<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Same behavior as on Tizen 4.0. |

  Table 33: "aria-activedescendant" attribute behavior
- [aria-atomic](https://www.w3.org/TR/wai-aria/#aria-atomic)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• In the "Live Region 2: Text Log" section, set "Atomic Property Value" to "true".<br>• Click "Start Log".<br>• When a line is added to the text box, JAWS reads all text box content, starting with the first line. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 34: "aria-atomic" attribute behavior
- [aria-autocomplete](https://www.w3.org/TR/wai-aria/#aria-autocomplete)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• To open the list box, press "Enter".<br>• To change the selected list item, use the "Up" and "Down" arrow keys.<br>• When the selected list item changes, JAWS reads the selected item. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 35: "aria-autocomplete" attribute behavior
- [aria-busy](https://www.w3.org/TR/wai-aria/#aria-busy)

  Example scenario:

  ```
  <script>
  var isBusy = 1;
  function update1() {
    if (isBusy == 1) {
      isBusy = 0;
      document.getElementById("test").setAttribute("aria-busy","false");
      document.getElementById("updateBusyButton").innerHTML="Update aria-busy tag, current is false";
    } else {
      isBusy = 1;
      document.getElementById("test").setAttribute("aria-busy","true");
      document.getElementById("updateBusyButton").innerHTML="Update aria-busy tag, current is true";
    }
  }

  var numFlag = 1;
  function update2() {
    numFlag = numFlag + 1;
    document.getElementById("num").innerHTML=numFlag;
  }
  </script>

  <div id="test" tabindex="0" aria-busy="true" role="" aria-live="polite">
    Test aria-busy, if aria-busy is true, content changes are not read
    <div id="num"> 1 </div>
  </div>

  <button id="updateBusyButton" onclick="update1();">Update aria-busy tag, current is true</button>
  <button id="updateContentButton" onclick="update2();">Update test target content</button>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• When the example page is loaded, `aria-busy` is `true` by default. Click "Update test target content". When the content changes, JAWS does not read the updated content.<br>• Switch `aria-busy` to `false` by clicking "Update aria-busy tag, current is true".<br>• Click "Update test target content". When the content changes, JAWS reads the updated content. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 36: "aria-busy" attribute behavior
- [aria-checked](https://www.w3.org/TR/wai-aria/#aria-checked)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Click a checkbox.<br>JAWS says: "xxx, selected" or "xxx, not selected". |
| Tizen | **Tizen 4.0**:<br>• The voice guide reads only the current checkbox state. It does not read when the checkbox state is changed.<br>**Tizen 3.0**:<br>• Not supported. The voice guide always says "xxx, not selected".<br>**Tizen 2.4**:<br>• Not supported. |

  Table 37: "aria-checked" attribute behavior
- [aria-controls](https://www.w3.org/TR/wai-aria/#aria-controls)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• JAWS says: "Press the JAWS key plus Alt and M to move to the controlled element". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 38: "aria-controls" attribute behavior
- [aria-current](https://www.w3.org/TR/wai-aria/#aria-current)

  Example scenario: [Breadcrumb Example](https://www.w3.org/TR/wai-aria-practices/examples/breadcrumb/index.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Breadcrumb Example" link.<br>JAWS says: "Breadcrumb Example current page, link". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 39: "aria-current" attribute behavior
- [aria-describedby](https://www.w3.org/TR/wai-aria/#aria-describedby)

  Example scenario:

  ```
  <li id="li1">
  Check out the video report for last year's <a href="festival.htm" aria-describedby="li1">National Folk Festival</a>.
  </li>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the link element.<br>JAWS reads: "National Folk Festival, link, Check out the video report for last year's National Folk Festival". |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Not supported. The attribute is in conflict with `aria-label` and `aria-labelledby`. |
| **Tizen 2.4**:<br>• Not supported. |  |

  Table 40: "aria-describedby" attribute behavior
- [aria-disabled](https://www.w3.org/TR/wai-aria/#aria-disabled)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "one" link.<br>JAWS says: "One, unavailable link".<br>• Move focus to the "three" button.<br>JAWS says: "Three button, unavailable".<br>• Focus cannot be moved to the "five" button. |
| Tizen | **Tizen 4.0**:<br>• When the "one" link has focus, the voice guide says: "One, link, turn off".<br>**Tizen 3.0**:<br>• Same behavior as on Tizen 4.0.<br>**Tizen 2.4**:<br>• Not supported. When the "one" link has focus, the voice guide says: "One, link". |

  Table 41: "aria-disabled" attribute behavior

- [aria-dropeffect](https://www.w3.org/TR/wai-aria/#aria-dropeffect)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to an empty cell.<br>JAWS says: "xxx cell is empty, droppable". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 42: "aria-dropeffect" attribute behavior
- [aria-expanded](https://www.w3.org/TR/wai-aria/#aria-expanded)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to "Show Message 1".<br>JAWS says: "Show Message 1 button, collapsed".<br>• Click "Show Message 1".<br>JAWS says "Expand".<br>• Move focus away from the expanded button.<br>• Move focus back to the expanded button.<br>JAWS says: "Hide Message 1 button, press the JAWS key plus Alt and M to move to the controlled element, expanded". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 43: "aria-expanded" attribute behavior
- [aria-flowto](https://www.w3.org/TR/wai-aria/#aria-flowto)

  Example scenario: [Using aria-flowto to give users a choice of reading order](http://3needs.org/en/testing/code/aria-flowto.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to "The Daily Planet".<br>JAWS says: "Heading level 1, The Daily Planet, has flow-to". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 44: "aria-flowto" attribute behavior
- [aria-grabbed](https://www.w3.org/TR/wai-aria/#aria-grabbed)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• See [aria-dropeffect](#aria-dropeffect) behavior. |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 45: "aria-grabbed" attribute behavior
- [aria-haspopup](https://www.w3.org/TR/wai-aria/#aria-haspopup)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to "About".<br>JAWS says: "About, has popup, link". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 46: "aria-haspopup" attribute behavior
- [aria-hidden](https://www.w3.org/TR/wai-aria/#aria-hidden)

  Example scenario:

  ```
  <html>
  <body onload="focusdiv()">
  <div id="test" tabindex="0" role="">
    <div aria-hidden="true"> on </div>
    <div> off
      <div>child</div>
    </div>
  </div>

  <script>
    function focusdiv() {
      document.getElementById("test").focus()
    }
  </script>
  </body>
  </html>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "test" `div` element.<br>JAWS does not read "on". |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 47: "aria-hidden" attribute behavior
- [aria-invalid](https://www.w3.org/TR/wai-aria/#aria-invalid)

  Example scenario: [Forms: Using aria-invalid to identify failed fields](https://www.w3.org/WAI/WCAG20/Techniques/working-examples/ARIA21/form-alert3.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Enter invalid information in a form field.<br>JAWS says: "xxx, invalid entry". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 48: "aria-invalid" attribute behavior
- [aria-label](https://www.w3.org/TR/wai-aria/#aria-label)

  Example scenario:

  ```
  <html>
    <button aria-label="Close">X</button>
  </html>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "X" button.<br>JAWS says: "Close button". |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• The voice guide says: "Button, Close".<br>**Tizen 2.4**:<br>• Same behavior as in the reference implementation. |

  Table 49: "aria-label" attribute behavior
- [aria-labelledby](https://www.w3.org/TR/wai-aria/#aria-labelledby)

  Example scenario:

  ```
  <html>
    <div id="billing">Billing Address</div>

    <div>
      <div id="name">Name</div>
      <input type="text" aria-labelledby="billing name"/>
    </div>
    <div>
      <div id="address">Address</div>
      <input type="text" aria-labelledby="billing address"/>
    </div>
  </html>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Name" field.<br>JAWS says: "Billing Address, Name, editable, blank".<br>• Move focus to the "Address" field.<br>JAWS says: "Billing Address, Address, editable, blank". |
| Tizen | **Tizen 4.0**:<br>• When the "Name" field has focus, the voice guide says: "Billing Address, Name".<br>• When the "Address" field has focus, the voice guide says: "Billing Address, Address".<br>**Tizen 3.0**:<br>• When the "Name" field has focus, the voice guide says: "Entry editing, Billing Address, Name".<br>• When the "Address" field has focus, the voice guide says: "Entry editing, Billing Address, Address".<br>**Tizen 2.4**:<br>• When the "Name" field has focus, the voice guide says: "Billing Address, Name, entry, press OK to edit".<br>• When the "Address" field has focus, the voice guide says: "Billing Address, Address, entry, press OK to edit". |

  Table 50: "aria-labelledby" attribute behavior
- [aria-level](https://www.w3.org/TR/wai-aria/#aria-level)

  Example scenario:

  ```
  <button role="heading" aria-level="1">text</button>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "text" button.<br>JAWS says: "Text, heading level 1, clickable". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 51: "aria-level" attribute behavior
- [aria-live](https://www.w3.org/TR/wai-aria/#aria-live)

  Example scenario: [Alert Example](https://www.w3.org/TR/2017/NOTE-wai-aria-practices-1.1-20171214/examples/alert/index.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Click "Trigger Alert".<br>• The alert message appears. JAWS reads the message text. |
| Tizen | **Tizen 4.0**:<br>• Same behavior as in the reference implementation.<br>**Tizen 3.0**:<br>• Limited support. Do not use.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 52: "aria-live" attribute behavior
- [aria-multiline](https://www.w3.org/TR/wai-aria/#aria-multiline)
  Not supported.
- [aria-multiselectable](https://www.w3.org/TR/wai-aria/#aria-multiselectable)

  Example scenario: [ARIA Multiselectable Listbox Example](https://cookiecrook.com/test/aria/multiselect/listbox.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Not supported. |
| Tizen | **Tizen 4.0**:<br>• Not supported. Specifying that the list is multiselectable within the name or description is recommended.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 53: "aria-multiselectable" attribute behavior
- [aria-orientation](https://www.w3.org/TR/wai-aria/#aria-orientation)

  Example scenario: [Slider Examples with aria-orientation and aria-valuetext](https://www.w3.org/TR/wai-aria-practices/examples/slider/slider-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Temperature" slider.<br>JAWS says: "Temperature, up-down slider, 68 degrees. To increase or decrease, use the yellow key".<br>• Move focus to the "Fan" slider.<br>JAWS says: "Fan, left-right slider, Off. To increase or decrease, use the yellow key". |
| Tizen | **Tizen 4.0**:<br>• Not supported. Specifying the slider orientation within the name or description is recommended.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 54: "aria-orientation" attribute behavior
- [aria-owns](https://www.w3.org/TR/wai-aria/#aria-owns)

  Example scenario:

  ```
  <div class="example">
    <div role="list">
      <div role="listitem" tabindex="0" aria-owns="fruit">Fruit</div>
      <div role="listitem" tabindex="0">Vegetables</div>
    </div>

    <div role="list" id="fruit" tabindex="0">
      <div role="listitem" tabindex="0">Apples</div>
      <div role="listitem" tabindex="0">Bananas</div>
    </div>
  </div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Fruit" element.<br>JAWS reads: "Fruit: Apples, Bananas". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 55: "aria-owns" attribute behavior

- [aria-posinset](https://www.w3.org/TR/wai-aria/#aria-posinset)

  Example scenario:

  ```
  <h2 id="label_fruit"> Available Fruit </h2>
  <ul role="listbox" aria-labelledby="label_fruit">
    <li role="option" aria-setsize="16" aria-posinset="5" tabindex="0">apples</li>
    <li role="option" aria-setsize="16" aria-posinset="6" tabindex="0">bananas</li>
    <li role="option" aria-setsize="16" aria-posinset="7" tabindex="0">cantaloupes</li>
    <li role="option" aria-setsize="16" aria-posinset="19" tabindex="0">dates</li>
  </ul>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to each list item.<br>JAWS says: "Apples, 5 of 16", "Bananas, 6 of 16", "Cantaloupes, 7 of 16", and "Dates, 19 of 16". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 56: "aria-posinset" attribute behavior
- [aria-pressed](https://www.w3.org/TR/wai-aria/#aria-pressed)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• To press a button, click it.<br>JAWS reads: "xxx button, pressed". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 57: "aria-pressed" attribute behavior
- [aria-readonly](https://www.w3.org/TR/wai-aria/#aria-readonly)

  Example scenario:

  ```
  <h2>Input text field and textarea with the aria-readonly="true" attribute.</h2>
  <div>
    <label for="textField3">First Name</label><br>
    <input type="text" id="textField3" value="Unknown" aria-readonly="true"></input>
  </div>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "First Name" field.<br>JAWS reads: "First Name, read-only edit, unknown". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 58: "aria-readonly" attribute behavior
- [aria-relevant](https://www.w3.org/TR/wai-aria/#aria-relevant)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• In the "Live Region 2: Text Log" section, set "Relevant Property Value" to "Removals".<br>• Click "Start Log".<br>• When a line is added to the text box, JAWS does not read the added line. |
| Tizen | **Tizen 4.0**:<br>• Limited support. Only the "additions" value is supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 59: "aria-relevant" attribute behavior
- [aria-required](https://www.w3.org/TR/wai-aria/#aria-required)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Email" field.<br>JAWS says: "Email, required". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 60: "aria-required" attribute behavior
- [aria-selected](https://www.w3.org/TR/wai-aria/#aria-selected)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the selected tab.<br>JAWS says: "xxx, selected". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 61: "aria-selected" attribute behavior
- [aria-setsize](https://www.w3.org/TR/wai-aria/#aria-setsize)

  Example scenario:

  ```
  <h2 id="label_fruit"> Available Fruit </h2>
  <ul role="listbox" aria-labelledby="label_fruit">
    <li role="option" aria-setsize="16" aria-posinset="5" tabindex="0">apples</li>
    <li role="option" aria-setsize="16" aria-posinset="6" tabindex="0">bananas</li>
    <li role="option" aria-setsize="16" aria-posinset="7" tabindex="0">cantaloupes</li>
    <li role="option" aria-setsize="16" aria-posinset="19" tabindex="0">dates</li>
  </ul>
  ```

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• See [aria-posinset](#aria-posinset) behavior. |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 62: "aria-setsize" attribute behavior
- [aria-sort](https://www.w3.org/TR/wai-aria/#aria-sort)

  Example scenario: [Data Grid Examples](https://www.w3.org/TR/wai-aria-practices/examples/grid/dataGrids.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• In "Example 2: Sortable Data Grid With Editable Cells", move focus to "Date".<br>JAWS says: "Date button, sorted ascending". |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 63: "aria-sort" attribute behavior
- [aria-valuemax](https://www.w3.org/TR/wai-aria/#aria-valuemax) and [aria-valuemin](https://www.w3.org/TR/wai-aria/#aria-valuemin)

  Not supported.
- [aria-valuenow](https://www.w3.org/TR/wai-aria/#aria-valuenow) and [aria-valuetext](https://www.w3.org/TR/wai-aria/#aria-valuetext)

  Example scenario: [Slider Examples with aria-orientation and aria-valuetext](https://www.w3.org/TR/wai-aria-practices/examples/slider/slider-2.html)

| Implementation | Behavior |
| --- | --- |
| Reference | **JAWS in Google Chrome™**:<br>• Move focus to the "Fan" slider.<br>JAWS says: "Fan, left-right slider, Off. To increase or decrease, use the yellow key".<br>• `aria-valuenow` describes the slider value as a number, but `aria-valuetext` describes the slider value as text. If defined, the screen reader reads the `aria-valuetext` value. |
| Tizen | **Tizen 4.0**:<br>• Not supported.<br>**Tizen 3.0**:<br>• Not supported.<br>**Tizen 2.4**:<br>• Not supported. |

  Table 64: "aria-valuenow" and "aria-valuetext" attribute behavior

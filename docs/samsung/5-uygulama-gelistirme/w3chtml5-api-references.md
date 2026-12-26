---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/w3chtml5-api-references.html
indirilme: 2026-12-26
---

# W3C/HTML5 API References

## DOM, Forms and Styles

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [HTML5 Forms (Partial)](http://www.w3.org/TR/2011/WD-html5-20110525/forms.html) | HTML5 form features. The content attribute currently not supported is:<br>•  `formnovalidate` of  `form` element | LCWD |
| [Selectors API Level 1](http://www.w3.org/TR/2012/WD-selectors-api-20120628/) | API for retrieving Element nodes from the DOM by matching against a group of selectors | LCWD |
| [Selectors API Level 2 (Partial)](http://www.w3.org/TR/2010/WD-selectors-api2-20100119/) | API for retrieving Element nodes from the DOM by matching against a group of selectors, and for testing if a given element matches a particular selector. The methods currently not supported are:<br>•  `queryScopedSelector, queryScopedSelectorAll` of  `NodeSelector` interface<br>•  `matchesSelector` of  `Element` interface | WD |
| [Media Queries (Partial)](http://www.w3.org/TR/2012/REC-css3-mediaqueries-20120619) | Offers a mechanism that allows adapting the layout and behavior of a Web page based on some of the characteristics of the device, including the screen width/height. The query currently not supported is:<br>•  `color-index, min-color-index, max-color-index, resolution, scan, print, 3d-glasses, grid` | REC |
| [CSS Transforms](http://www.w3.org/TR/2012/WD-css3-transforms-20120911/) | CSS transforms allows elements styled with CSS to be transformed in two-dimensional or three-dimensional space. | WD |
| [CSS Animations Module Level 3](http://www.w3.org/TR/2012/WD-css3-animations-20120403/) | CSS Animations allow an author to modify CSS property values over time. | WD |
| [CSS Transitions Module Level 3 (Partial)](http://www.w3.org/TR/2012/WD-css3-transitions-20120403/) | CSS Transitions allow property changes in CSS values to occur smoothly over a specified duration. The method and attribute currently not supported are:<br>•  `initTransitionEvent` of  `TransitionEvent` interface<br>•  `pseudoElement` of  `TransitionEvent` interface | WD |
| [CSS Color Module Level 3](http://www.w3.org/TR/2011/REC-css3-color-20110607) | CSS3 color enhancements related to color values and properties for foreground color and group opacity | REC |
| [CSS Backgrounds and Borders Module Level 3](http://www.w3.org/TR/2012/CR-css3-background-20120724/) | Rounded corners, complex background images, shadow effects. | CR |
| [CSS Flexible Box Layout Module](http://www.w3.org/TR/2012/WD-css3-flexbox-20120612/) | CSS box model optimized for user interface design. | LCWD |
| [CSS Multi-column Layout Module (Partial)](http://www.w3.org/TR/2011/CR-css3-multicol-20110412) | Creates multiple columns for laying out text. The property currently not supported is:<br>•  `column-fill`<br>The values currently not supported are:<br>• `column`, `avoid-page` and `avoid-column` of properties `break-before` and `break-after`<br>• `avoid-page` and `avoid-column` of property `break-inside` | CR |
| [CSS Text Module Level 3 (Partial)](http://www.w3.org/TR/2012/WD-css3-text-20121113) | CSS properties for text manipulation and specifies their processing model. The properties currently not supported are:<br>•  `text-justify, text-decoration-color, text-decoration-line, text-decoration-style, text-decoration-skip, hanging-punctuation` | WD |
| [CSS Basic User Interface Module Level 3 (CSS3 UI)](http://www.w3.org/TR/2012/WD-css3-ui-20120117/) | User interface related CSS enhancements. | LCWD |
| [CSS Fonts Module Level 3 (Partial)](http://www.w3.org/TR/2012/WD-css3-fonts-20120823) | @font-face rule with downloadable font src URL. The features currently not supported are:<br>•  `font-feature-settings, font-language-override, font-synthesis, font-variant-alternates, font-variant-caps, font-variant-east-asian, font-variant-numeric, font-variant-position, font-size-adjust, font-stretch` | WD |
| [WOFF File Format 1.0](http://www.w3.org/TR/2012/PR-WOFF-20121011/) | Web Open Font Format: File Format 1.0. | PR |
| [DOM/JavaScript related HTML5 Enhancements](http://www.w3.org/TR/2011/WD-html5-20110525/) | Handy DOM/JavaScript related enhancements in HTML5. | LCWD |

## Device

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Touch Events version 1 (Partial)](http://www.w3.org/TR/2013/WD-touch-events-20130124/) | W3C touch event specification for touch devices. The method currently not supported is:<br>•  `identifiedTouch` of  `TouchList` interface | WD |
| [DeviceOrientation Event Specification (Partial)](http://www.w3.org/TR/2011/WD-orientation-event-20111201) | Provides access to orientation and acceleration data. The method and event currently not supported are:<br>•  `initAccelerometerEvent` of  `DeviceMotionEvent` interface<br>•  `compassneedscalibration` event<br>• [Required feature](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/application-filtering):<br>◦  `http://tizen.org/feature/sensor.accelerometer`<br>◦  `http://tizen.org/feature/sensor.gyroscope`<br>◦  `http://tizen.org/feature/sensor.magnetometer` | LCWD |
| [Battery Status API](http://www.w3.org/TR/2012/CR-battery-status-20120508) | W3C Battery API defines new DOM event types that provide information about the battery status of the hosting device. | CR |
| [Vibration API](http://www.w3.org/TR/2012/WD-vibration-20120202/) | Haptic feedback API from W3C. | LCWD |
| [HTML5 Browser state](http://www.w3.org/TR/2012/WD-html5-20120329/offline.html?path=5_4_5#event-online) | Signals when network connectivity is available to the Web environment | LCWD |
| [The Screen Orientation API](http://www.w3.org/TR/2012/WD-screen-orientation-20120522) | To provide an interface for web applications to be able to read the screen orientation state, to be informed when this state changes and to be able to lock the screen orientation to a specific state<br>• [Required feature](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/application-filtering):<br>◦  `http://tizen.org/feature/sensor.magnetometer` | WD |
| [The Network Information API](http://www.w3.org/TR/2012/WD-netinfo-api-20121129/) | W3C Network Information API provides an interface for the Web Applications to access the underlying network information (connection info) of the device. | WD |
| [Gamepad API](http://www.w3.org/TR/gamepad/) | The Gamepad API specifies interfaces to access and respond to signals from gaming controllers and other game accessory devices in a structured way. It contains 3 interfaces:<br>• `Gamepad`<br>•  `GamepadButton`<br>•  `GamepadEvent`<br>The method `navigator.getGamepads()`  returns an array of `Gamepad` objects for each instance of gamepad connected to the device. | WD |

## Graphics

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [HTML5 The  `canvas` element (Partial)](http://www.w3.org/TR/2012/WD-html5-20120329/the-canvas-element.html#the-canvas-element) | HTML5 canvas element including 2D context and text. The method currently not supported is:<br>•  `toBlob` of  `HTMLCanvasElement` interface | LCWD |
| [HTML Canvas 2D Context (Partial)](http://www.w3.org/TR/2012/WD-2dcontext-20120329/) | 2D Context for the HTML canvas element. The methods currently not supported are:<br>•  `drawSystemFocusRing, drawCustomFocusRing, scrollPathIntoView` of  `CanvasRenderingContext2D` interface | WD |
| [HTML5 SVG](http://www.w3.org/TR/2011/WD-html5-20110525/the-map-element.html#svg-0) | Inline SVG (1.1) support in HTML5 | LCWD |

## Media

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [HTML5 The  `video` element (Partial)](http://www.w3.org/TR/2011/WD-html5-20110525/the-iframe-element.html#the-video-element) | HTML5 video element. The attributes currently not supported are:<br>•  `startOffsetTime` and  `videoTracks` of  `HTMLMediaElement` interface | LCWD |
| [HTML5 The  `audio` element (Partial)](http://www.w3.org/TR/2011/WD-html5-20110525/the-iframe-element.html#the-audio-element) | HTML5 audio element. The attributes currently not supported are:<br>•  `startOffsetTime` and  `audioTracks` of  `HTMLMediaElement` interface | LCWD |
| [`getUserMedia` (Partial)](http://dev.w3.org/2011/webrtc/editor/getusermedia-20111130.html) | API that directly manipulates streams from cameras and microphones. The dictionary member currently not supported is:<br>•  `audio` of  `MediaStreamOptions` dictionary<br>• Privilege:<br>◦  [`http://tizen.org/privilege/mediacapture`](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges) (Public level)<br>• [Required feature](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/application-filtering):<br>◦  `http://tizen.org/feature/camera`<br>◦  `http://tizen.org/feature/microphone` | ED |
| [Web Audio API (Partial)](http://www.w3.org/TR/2012/WD-webaudio-20121213/) | W3C Web Audio API describes a high-level JavaScript API for processing and synthesizing audio in Web Applications. The interfaces and attribute currently not supported are:<br>•  `MediaElementAudioSourceNode` and  `MediaStreamAudioSourceNode` interfaces<br>•  `computedValue` of  `AudioParam` interface<br>The enum string constant value currently not supported for  `panningModel` attribute is:<br>•  `SOUNDFIELD` of  `PanningModelType` enum | WD |
| [HTML Media Capture](http://www.w3.org/TR/2012/WD-html-media-capture-20120712/) | Capture and record multimedia content with input tag.<br>• [Required feature](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/application-filtering):<br>◦  `http://tizen.org/feature/camera`<br>◦  `http://tizen.org/feature/microphone` | LCWD |

## Communication

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [The WebSocket API](http://www.w3.org/TR/2012/CR-websockets-20120920) | Offers bi-directional network connectivity. | CR |
| [XMLHttpRequest Level 2](http://www.w3.org/TR/2012/WD-XMLHttpRequest-20120117/) | Enhancements on XHR, including binary file uploading, formdata submission, transfer progress, etc. | WD |
| [HTML5 The session history of browsing contexts (Partial)](http://www.w3.org/TR/2011/WD-html5-20110525/history.html#history) | Navigating the sequence of documents in a browsing context. The methods currently not supported are:<br>•  `resolveURL` of  `Location` interface<br>•  `initPopStateEvent` of  `PopStateEvent` interface<br>•  `initPageTransitionEvent` of  `PageTransitionEvent` interface | LCWD |
| [Server-Sent Events](http://www.w3.org/TR/2011/WD-eventsource-20111020) | The API allows triggering DOM events based on push notifications(via HTTP and other protocols). | WD |
| [HTML5 Web Messaging](http://www.w3.org/TR/2012/CR-webmessaging-20120501) | HTML5 Web Messaging. The postMessage API allows for Web Applications to communicate between each other. | CR |

## Storage

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Web Storage](http://www.w3.org/TR/2011/CR-webstorage-20111208/) | W3C storage specification including session and local storage. | CR |
| [File API](http://www.w3.org/TR/2011/WD-FileAPI-20111020/) | Reads files from local device file system. | WD |
| [File API: Directories and System](http://www.w3.org/TR/2011/WD-file-system-api-20110419) | API that allows accessing the device file system.<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges):  `http://tizen.org/privilege/unlimitedstorage` | WD |
| [File API: Writer (Partial)](http://www.w3.org/TR/2011/WD-file-writer-api-20110419/) | Saves or modifies files in local device file system. The interface and method currently not supported are:<br>•  `FileSaver` interface<br>•  `saveAs` of  `Window` interface<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges):  `http://tizen.org/privilege/unlimitedstorage` | WD |
| [HTML5 Application caches](http://www.w3.org/TR/2012/WD-html5-20120329/offline.html#appcache) | HTML5 application cache and custom handlers. | LCWD |
| [Indexed Database API (Partial)](http://www.w3.org/TR/2011/WD-IndexedDB-20111206/) | A database of values and hierarchical objects that integrates naturally with JavaScript, and can be queried and updated very efficiently. The attributes and method currently not supported are:<br>•  `oldVersion, newVersion` of  `IDBVersionChangeEvent` interface<br>•  `initIDBVersionChangeEvent` of  `IDBVersionChangeEvent` interface<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges):  `http://tizen.org/privilege/unlimitedstorage` | WD |
| [Web SQL Database](http://www.w3.org/TR/2010/NOTE-webdatabase-20101118/) | API for storing data in databases that can be queried using a variant of SQL.<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges):  `http://tizen.org/privilege/unlimitedstorage` | Note |

## Security

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Cross-Origin Resource Sharing](http://www.w3.org/TR/2012/WD-cors-20120403) | Sharing of resources across different domains. | LCWD |
| [HTML5 The  `iframe` element](http://www.w3.org/TR/2011/WD-html5-20110525/the-iframe-element.html?path=5_2_8#the-iframe-element) | Access restriction (sandboxing) for iframe content. The available values of sandbox attribute are:<br>•  `allow-same-origin, allow-scripts, allow-forms, allow-top-navigation` | LCWD |
| [Content Security Policy 1.0 (Partial)](http://www.w3.org/TR/2012/CR-CSP-20121115) | Defines a policy language used to declare a set of content restrictions for a web resource, and a mechanism for transmitting the policy from a server to a client where the policy is enforced. The directive currently not supported is:<br>•  `object-src` | CR |

## UI

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Clipboard API and events (Partial)](http://www.w3.org/TR/2012/WD-clipboard-apis-20120223/) | To describe APIs for clipboard operations such as copy, cut & paste in web applications.<br>• The constructor of  `ClipboardEvent` interface is not supported. | WD |
| [HTML5 Drag and drop (Partial)](http://www.w3.org/TR/2012/WD-html5-20120329/dnd.html) | To define an event-based drag-and-drop mechanism. The method currently not supported is:<br>•  `addElement` of  `DataTransfer` interface | LCWD |
| [Web Notifications (Partial)](http://www.w3.org/TR/2012/WD-notifications-20120614) | To define an API for displaying simple notifications to the user. The dictionary members currently not supported are:<br>•  `titleDir, bodyDir` of  `NotificationOptions` dictionary<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): `http://tizen.org/privilege/notification` | WD |

## Performance and Optimization

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Web Workers (Partial)](http://www.w3.org/TR/2012/CR-workers-20120501) | API that allows Web application authors to spawn background workers running scripts in parallel to their main page. The event handlers, interfaces and attributes currently not supported are:<br>•  `ononline, onoffline` of  `WorkerGlobalScope` interface<br>•  `SharedWorkerGlobalScope` and  `SharedWorker` interfaces<br>•  `lineno, filename` of  `ErrorEvent` interface | CR |
| [Page Visibility](http://www.w3.org/TR/2012/CR-page-visibility-20120726/) | This specification defines a means for developers to programmatically determine the current visibility state of the page in order to develop power and CPU efficient Web applications. | CR |
| [Timing control for script-based animations](http://www.w3.org/TR/2012/WD-animation-timing-20120221/) | Resource effective animation timing control by user agent. | LCWD |
| [Navigation Timing](http://www.w3.org/TR/2012/REC-navigation-timing-20121217/) | This specification defines an interface for web applications to access timing information related to navigation and elements. | REC |

## Location

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Geolocation API Specification](http://www.w3.org/TR/2012/PR-geolocation-API-20120510) | Provides scripted access to geographical location information associated with the hosting device.<br>• [Privilege level](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): Public<br>• [Privilege](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/security-and-api-privileges): `http://tizen.org/privilege/location`<br>• [Required feature](https://developer.tizen.org/development/training/web-application/understanding-tizen-programming/application-filtering):<br>◦  `http://tizen.org/feature/location.gps` | PR |

## Widget

| Specification | Description | [Status](#status) |
| --- | --- | --- |
| [Widget Packaging and XML Configuration](http://www.w3.org/TR/2011/REC-widgets-20110927/) | A packaging format and metadata for a class of software known as  `widgets.` | REC |
| [Widget Interface](http://www.w3.org/TR/2011/WD-widgets-apis-20110607/) | API for widgets that provides, amongst other things, functionality for accessing a widget's metadata and persistently storing data. | LCWD |
| [XML Digital Signatures for Widgets](http://www.w3.org/TR/2011/PR-widgets-digsig-20110811/) | A profile of the XML Signature Syntax and Processing 1.1 specification to allow a widget package to be digitally signed. | PR |
| [Widget Access Request Policy](http://www.w3.org/TR/2012/REC-widgets-access-20120207/) | The security model controlling network access from within a widget, as well as a method for authors to request that the user agent grant access to certain network resources or sets thereof. | REC |

> **W3C Specification Status**:
>
> - ED: Editor’s Draft
> - WD: Working Draft
> - LCWD: Last Call Working Draft
> - CR: Candidate Recommendation
> - PR: Proposed Recommendation
> - REC: Recommendation
>
> See [W3C Technical Report Development Process](http://www.w3.org/2005/10/Process-20051014/tr#maturity-levels) for more details.

**Note**: The APIs in ED, WD, LC status are considered to be in preliminary state. Such APIs do not carry a version compatibility promise. They may change in future versions of Tizen if the specifications change.

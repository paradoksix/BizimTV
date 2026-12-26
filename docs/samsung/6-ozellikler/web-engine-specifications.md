---
kaynak: https://developer.samsung.com/smarttv/develop/specifications/web-engine-specifications.html
indirilme: 2026-12-26
---

# Web Engine Specifications

This topic describes the Web standard and CSS feature details supported on Samsung devices.

## Web Engine Version

The following table lists the Web engine version provided with each TV model year and other devices.

| TV Model Year | Platform Version | Web Engine |  |
| --- | --- | --- | --- |
| TV Model Year | Platform Version | Type | Version |
| 2026 | Tizen 10.0 | Chromium | M130 |
| 2025 | Tizen 9.0 | Chromium | M120 |
| 2024 | Tizen 8.0 | Chromium | M108 |
| 2023 | Tizen 7.0 | Chromium | M94 |
| 2022 | Tizen 6.5 | Chromium | M85 |
| 2021 | Tizen 6.0 | Chromium | M76 |
| 2020 | Tizen 5.5 | Chromium | M69 |
| 2019 | Tizen 5.0 | Chromium | M63 |
| 2018 | Tizen 4.0 | Chromium | M56 |
| 2017 | Tizen 3.0 | Chromium | M47 |
| 2016 | Tizen 2.4 | Webkit | r152340 |
| 2015 | Tizen 2.3 | Webkit | r152340 |

Table 1. Web engine version

## Web Standard Feature Support

The Samsung TV Web engine supports a variety of standard Web features.

### JavaScript (ES6)

The following table lists support for JavaScript features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Array.prototype.copyWithin() method | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| Arrow functions | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| Classes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Default parameter values | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Destructuring assignment syntax | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| For-of loops | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Generator objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Lexical declarations | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Map objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Module objects | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |
| new.target property | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Number object extensions | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Object.assign() method | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Octal and binary literals | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Promise objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Proxy objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| Reflect object | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| Rest parameters | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Symbol objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| Tail call elimination | Yes | No | No | No | No | No | No | No | No | No | No | No |
| Template literals | Yes<br>(partially) | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes | No | No | No |
| TypedArray objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| WeakMap objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| WeakSet objects | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 2. JavaScript (ES6) feature support

### Device

The following table lists support for Web standard features related to device hardware.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `devicePixelRatio` property | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Geolocation API](https://www.w3.org/TR/geolocation/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | Yes | Yes |

Table 3. Device feature support

### DOM

The following table lists support for Web standard DOM features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DOM3 `WheelEvent` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `EventSource` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Geometry Interfaces Module](https://www.w3.org/TR/geometry-1/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `ImageData()` constructor | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `KeyboardEvent` attributes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| `matchMedia()` method | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `MutationObserver` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Page Visibility API](https://www.w3.org/TR/page-visibility/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `scrollingElement` property | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `spellcheck` attribute | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 4. DOM feature support

### File System

The following table lists support for [File API](https://www.w3.org/TR/FileAPI/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `a` element `download` attribute | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `Blob` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [FileReader API](https://www.w3.org/TR/FileAPI/#APIASynch) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 5. File system feature support

### Graphics

The following table lists support for Web standard graphics features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Animated PNG graphics | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ImageBitmap` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ImageBitmapRenderingContext` interface | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | No | No | No |
| `imageSmoothingQuality` property | Yes | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | Yes<br>(basic support) | No | No | No |
| `requestAnimationFrame()` methods | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Web Animations API](https://www.w3.org/TR/web-animations/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [WebGL API](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) (Canvas 3D) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 6. Graphics feature support

### Multimedia

The following table lists support for Web standard multimedia features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Audio Output Devices API](https://www.w3.org/TR/audio-output/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(basic support) | No | No | No | No |
| [Encrypted Media Extensions (EME)](https://www.w3.org/TR/encrypted-media/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `getUserMedia()` method | Yes<br>(basic support) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| HTML5 `video` element | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Media Source Extensions (MSE)](https://www.w3.org/TR/media-source/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [MediaStream Image Capture](https://www.w3.org/TR/image-capture/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| Portable Native Client (PNaCl) | No | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| VP9 codec | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| [Web Audio API](https://www.w3.org/TR/webaudio/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| WebP image format | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 7. Multimedia feature support

### Network and Connectivity

The following table lists support for Web standard network and connectivity features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| HTTP/2 | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ReadableStream` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| TLS 1.2 | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [WebSocket API](https://websockets.spec.whatwg.org/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 8. Network and connectivity feature support

### Offline Storage

The following table lists support for Web standard offline storage features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CacheStorage` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [IndexedDB API](https://www.w3.org/TR/IndexedDB/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `SharedWorker` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Quota Management API](https://www.w3.org/TR/quota-api/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Web SQL Database](https://www.w3.org/TR/webdatabase/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 9. Offline storage feature support

### Performance

The following table lists support for Web standard performance features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |  |
| [Navigation Timing](https://www.w3.org/TR/navigation-timing/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `performance.now()` method | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |  |
| [Preload](https://www.w3.org/TR/preload/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| `requestIdleCallback()` method | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| [Resource Timing](https://www.w3.org/TR/resource-timing/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | No | ^^ |
| [User Timing](https://www.w3.org/TR/user-timing/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | No | ^^ |

Table 10. Performance feature support

### Real-time Communication

The following table lists support for Web standard real-time communication features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Push API](https://www.w3.org/TR/push-api/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `SpeechRecognition` interface | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [WebRTC API](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No | No | No |

Table 11. Real-time communication feature support

### Security

The following table lists support for Web standard security features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AES_256_GCM for TLS | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes |
| [Content Security Policy Level 1](https://www.w3.org/TR/CSP1/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes |
| [Content Security Policy Level 2](https://www.w3.org/TR/CSP2/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Cross-Origin Resource Sharing (CORS)](https://www.w3.org/TR/cors/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [HTTP Public Key Pinning (HPKP)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Public_Key_Pinning) | No | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| Mixed content checking | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| "Strict-Transport-Security" response header | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| [Subresource Integrity](https://www.w3.org/TR/SRI/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| "Update-Insecure-Requests" response header | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Web Cryptography API](https://www.w3.org/TR/WebCryptoAPI/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| "X-Frame-Options" response header | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 12. Security feature support

### User Input

The following table lists support for Web standard user input features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `autocapitalize` attribute | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `datalist` element | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| DOM3 `mouseenter` & `mouseleave` events | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Form validation | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `input` event | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | Yes | Yes |
| `MouseEvent.buttons` property | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `touch-action` property | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Touch Events](https://www.w3.org/TR/touch-events/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [WebVR API](https://developer.mozilla.org/en-US/docs/Web/API/WebVR_API) | No | No | No | No | No | No | No | No | No | No | No | No |

Table 13. User input feature support

### Web Components

The following table lists support for standard Web components.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Custom Elements](https://www.w3.org/TR/custom-elements/) | Yes | No | No | No | No | Yes | Yes | Yes | Yes | Yes | No | No |
| [HTML Imports](https://www.w3.org/TR/html-imports/) | Yes | No | No | No | No | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Shadow DOM v0](https://www.w3.org/TR/shadow-dom/) | No | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| Shadow DOM v1 | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `template` element | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 14. Web components feature support

### Miscellaneous Features

The following table lists support for miscellaneous Web standard features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Beacon](https://www.w3.org/TR/beacon/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No |
| `details` and `summary` elements | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `dialog` element | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Encoding API](https://developer.mozilla.org/en-US/docs/Web/API/Encoding_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `iframe` element `sandbox` attribute | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `iframe` element `srcdoc` attribute | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes |
| `navigator.language` property | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [Permissions API](https://www.w3.org/TR/permissions/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `picture` element | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [Pointer Lock](https://www.w3.org/TR/pointerlock/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [WOFF File Format 2.0](https://www.w3.org/TR/WOFF2/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| [XSL Transformations (XSLT)](https://www.w3.org/TR/xslt20/) | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 15. Miscellaneous W3C feature support

## CSS Feature Support

### Anchor Positioning

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `anchor()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `anchor-center` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `anchor-size()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `anchor-name` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `anchor-scope` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-area` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-anchor` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-try` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-try-fallbacks` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-try-order` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `position-visibility` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@position-try` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSPositionTryRule` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 16. Anchor Positioning support

### Animation Worklet Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CSS` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Worklet` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `WorkletAnimation` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 17. Animation Worklet Level 1 support

### Animations Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `animation-name` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-duration` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-timing-function` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-iteration-count` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-direction` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-play-state` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-delay` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation-fill-mode` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `animation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@keyframes` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `AnimationEvent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `CSSRule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `CSSKeyframesRule` | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `CSSKeyframeRule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Element` | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |

Table 18. Animations Level 1 support

### Animations Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `animation-composition` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `animation-duration` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `animation-timeline` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `animation` | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `CSSAnimation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 19. Animations Level 2 support

### Background and Borders Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `background-repeat` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-attachment` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-clip` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-origin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top-left-radius` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top-right-radius` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom-right-radius` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom-left-radius` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-radius` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image-source` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image-slice` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image-outset` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image-repeat` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-image` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-shadow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 20. Background and Borders Level 3 support

### Backgrounds and Borders Level 4

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `background-position-x` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `background-position-y` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `background-position-block` | No | No | No | No | No | No | No | No | No | No | No | No |
| `background-position-inline` | No | No | No | No | No | No | No | No | No | No | No | No |
| `background-clip` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |

Table 21. Backgrounds and Borders Level 4 support

### Basic User Interface Level 3

The following table lists support for [CSS Basic User Interface Level 3](https://www.w3.org/TR/css-ui-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `box-sizing` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline-offset` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `resize` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-overflow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `cursor` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `caret-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |

Table 22. Basic User Interface Level 3 support

### Basic User Interface Level 4

The following table lists support for [CSS Basic User Interface Level 4](https://www.w3.org/TR/css-ui-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `accent-color` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `appearance` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `input-security` | No | No | No | No | No | No | No | No | No | No | No | No |
| `caret` | No | No | No | No | No | No | No | No | No | No | No | No |
| `caret-shape` | No | No | No | No | No | No | No | No | No | No | No | No |
| `cursor` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `field-sizeing` | No | No | No | No | No | No | No | No | No | No | No | No |
| `resize` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `text-overflow` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `user-select` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `nav-up` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `nav-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `nav-down` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `nav-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `outline-color` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `pointer-events` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 23. Basic User Interface Level 4 support

### Borders and Box Decorations Level 4

The following table lists support for [CSS Borders and Box Decorations Level 4](https://drafts.csswg.org/css-borders-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `stripes()` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stripes() in border-color shorthand` | No | No | No | No | No | No | No | No | No | No | No | No |
| `border-top-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-right-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-bottom-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-left-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-block-start-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-block-end-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-inline-start-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-inline-end-radius` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corner-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-top-left-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-top-right-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-bottom-right-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-bottom-left-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-start-start-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-start-end-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-end-end-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-end-start-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-top-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-bottom-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-left-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-right-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-block-start-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-block-end-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-inline-start-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `corners-inline-end-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-limit` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-clip` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-clip-top` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-clip-right` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-clip-bottom` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-clip-left` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `box-shadow-color` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `box-shadow-offset` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `box-shadow-blur` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `box-shadow-spread` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `box-shadow-position` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `border-shape` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 24. Borders and Box Decorations Level 4 support

### Box Alignment Level 3

The following table lists support for [CSS Box Alignment Level 3](https://www.w3.org/TR/css-align-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `align-self` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `align-items` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `align-content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `justify-self` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No | No |
| `justify-items` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No | No |
| `justify-content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No |
| `place-content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No | No | No |
| `place-items` | Yes | Yes | Yes | Yes<br>(partially) | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `gap` | Yes | Yes | Yes | Yes<br>(partially) | Yes | Yes<br>(partially) | Yes | Yes | No | No | No | No |
| `column-gap` | Yes | Yes | Yes | Yes<br>(partially) | Yes | Yes<br>(partially) | Yes | Yes | Yes | Yes | Yes | Yes |
| `row-gap` | Yes | Yes | Yes | Yes<br>(partially) | Yes | Yes<br>(partially) | Yes | No | No | No | No | No |

Table 25. Box Alignment Level 3 support

### Box Model Level 4

The following table lists support for [CSS Box Model Level 4](https://www.w3.org/TR/css-box-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `margin-trim` | No | No | No | No | No | No | No | No | No | No | No | No |

Table 26. Box Model Level 4 support

### Box Sizing Level 3

The following table lists support for [CSS Box Sizing Level 3](https://www.w3.org/TR/css-sizing-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `min-width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `max-width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `min-height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `max-height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `column-width` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 27. Box Sizing Level 3 support

### Box Sizing Level 4

The following table lists support for [CSS Box Sizing Level 4](https://www.w3.org/TR/css-sizing-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `aspect-ratio` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `contain-intrinsic-size` | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `contain-intrinsic-width` | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No |
| `contain-intrinsic-height` | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No |
| `contain-intrinsic-block-size` | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No |
| `contain-intrinsic-inline-size` | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No |
| `min-intrinsic-sizing` | No | No | No | No | No | No | No | No | No | No | No | No |
| `width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `min-width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `max-width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `min-height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `max-height` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `inline-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `min-inline-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `max-inline-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `block-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `min-block-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `max-block-size` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |

Table 28. Box Sizing Level 4 support

### Cascading and Inheritance Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `unset` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `all` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 29. Cascading and Inheritance Level 3 support

### Cascading and Inheritance Level 4

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `revert` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `all` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 30. Cascading and Inheritance Level 4 support

### Cascading and Inheritance Level 5

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `revert-layer` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `all` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `@layer` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `CSSLayerBlockRule` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `CSSLayerStatementRule` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

Table 31. Cascading and Inheritance Level 5 support

### Cascading and Inheritance Level 6

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Scoped Descendant Combinator` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@scope` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `CSSScopeRule` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 32. Cascading and Inheritance Level 6 support

### Color Adjustment Level 1

The following table lists support for [CSS Adjustment Level 1](https://www.w3.org/TR/css-color-adjust-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `print-color-adjust` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `forced-color-adjust` | Yes | Yes | Yes | Yes<br>(partially) | Yes | No | No | No | No | No | No | No |
| `color-scheme` | Yes | Yes | Yes | Yes<br>(partially) | Yes | No | No | No | No | No | No | No |

Table 33. Color Adjustment Level 1 support

### Color HDR Level 1

The following table lists support for [CSS Color HDR Level 1](https://www.w3.org/TR/css-color-hdr-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rec2100-pq color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rec2100-hlg color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rec2100-linear color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Jzazbz color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `JzCzHz color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `ICtCp color space` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 34. Color HDR Level 1 support

### Color Level 3

The following table lists support for [CSS Color Level 3](https://www.w3.org/TR/css-color-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rgba` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `hsl` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `hsla` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `currentColor` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transparent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `opacity` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 35. Color Level 3 support

### Color Level 4

The following table lists support for [CSS Color Level 4](https://www.w3.org/TR/css-color-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `comma-less colors` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `/ alpha` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `optional alpha` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `Hex with alpha` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `rebeccapurple` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `system colors` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `hwb()` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `lab()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `oklab()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `lch()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `oklch()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `color()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `percentages in opacity` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 36. Color Level 4 support

### Color Level 5

The following table lists support for [CSS Color Level 5](https://drafts.csswg.org/css-color-5) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `color-mix()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `color-adjust()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `relative color` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `light-dark()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `device-cmyk()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSColorProfileRule` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 37. Color Level 5 support

### Color Level 6

The following table lists support for [CSS Color Level 6](https://drafts.csswg.org/css-color-6) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `color-contrast()` | No | No | No | No | No | No | No | No | No | No | No | No |
| `color-layers()` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 38. Color Level 6 support

### Compatibility

The following table lists support for [CSS Compatibility](https://compat.spec.whatwg.org/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `touch-action` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 39. Compatibility support

### Compositing and Blending Level 1

The following table lists support for [CSS Compositing and Blending Level 1](https://www.w3.org/TR/compositing-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `mix-blend-mode` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `isolation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `background-blend-mode` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 40. Compositing and Blending Level 1 support

### Composition and Blending Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `mix-blend-mode` | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No | No | No |

Table 41. Composition and Blending Level 2 support

### Conditional Rules Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@supports` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `CSSRule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `CSSConditionRule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `CSSMediaRule` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `CSSSuportsRule` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `CSS` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 42. Conditional Rules Level 3 support

### Conditional Rules Level 4

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@supports` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 43. Conditional Rules Level 4 support

### Conditional Rules Level 5

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@supports` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `@when` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@else` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 44. Conditional Rules Level 5 support

### Containment Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `contain` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 45. Containment Level 1 support

### Containment Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `contain` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `content-visibility` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ContentVisibilityAutoStateChangeEvent` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 46. Containment Level 2 support

### Containment Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cqw` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `cqh` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `cqi` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `cqb` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `cqmin` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `cqmax` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `container-type` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `container-name` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `container` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `@container` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `CSSContainerRule` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 47. Containment Level 3 support

### Counter Styles Level 3

The following table lists support for [CSS Counter Styles Level 3](https://www.w3.org/TR/css-counter-styles-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@counter-style example/system` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/negative` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/prefix` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/suffix` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/range` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/symbols` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/additive-symbols` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/pad` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/fallback` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style example/speak-as` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@counter-style` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `CSSRule` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `CSSCounterStyleRule` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |

Table 48. Counter Styles Level 3 support

### CSS 2 Assigning property values, Cascading, and Inheritance

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `inheritance` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 49. CSS 2 Assigning property values, Cascading, and Inheritance support

### CSS 2 Box Model

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `border-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-right-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-left-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-right-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-left-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-top-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-right-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-bottom-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-left-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `padding-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `padding-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `padding-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `padding-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `padding` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 50. CSS 2 Box Model support

### CSS 2 Colors and Backgrounds

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `background-attachment` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-image` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background-repeat` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `background` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 51. CSS 2 Colors and Backgrounds support

### CSS 2 Fonts

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font-family` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `font-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `font-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `font-variant` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `font-weight` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `font` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 52. CSS 2 Fonts support

### CSS 2 Generated Content, Automatic Numbering, and Lists

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `counter-increment` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `counter-reset` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `list-style-image` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `list-style-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `list-style-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `list-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `quotes` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:before` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:after` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 53. CSS 2 Generated Content, Automatic Numbering, and Lists support

### CSS 2 Media Types

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Syntax` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 54. CSS 2 Media Types support

### CSS 2 Paged Media

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `orphans` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `page-break-after` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `page-break-before` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `page-break-inside` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `widows` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page/margin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page/margin-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page/margin-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page/margin-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page/margin-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `@page` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 55. CSS 2 Paged Media support

### CSS 2 Selectors

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Universal selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Type selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Descendant selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Child selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Adjacent sibling selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Attribute selectors` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Class selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ID selector` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:first-child` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:link` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:visited` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:hover` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:active` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:focus` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:lang()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:first-line` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:first-letter` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |

Table 56. CSS 2 Selectors support

### CSS 2 Tables

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `border-collapse` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `border-spacing` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `caption-side` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `empty-cells` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `table-layout` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 57. CSS 2 Tables support

### CSS 2 Text

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `letter-spacing` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-align` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-decoration` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-indent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-transform` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `white-space` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `word-spacing` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 58. CSS 2 Text support

### CSS 2 User Interface

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cursor` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `outline` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 59. CSS 2 User Interface support

### CSS 2 Visual Effects

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `clip` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `overflow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `visibility` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 60. CSS 2 Visual Effects support

### CSS 2 Visual Formatting Model

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `clear` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `direction` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `display` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `float` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `unicode-bidi` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `z-index` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 61. CSS 2 Visual Formatting Model support

### CSS 2 Visual Formatting Model Details

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `line-height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `max-height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `max-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `min-height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `min-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `vertical-align` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 62. CSS 2 Visual Formating Model Details support

### CSSOM View

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scroll-behavior` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `Window` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `MediaQueryList` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `MediaQueryListEvent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `Screen` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `Document` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `CaretPosition` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `Element` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `HTMLElement` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `HTMLImageElement` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Range` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `MouseEvent` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Text` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSPseudoElement` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 63. CSSOM View support

### Custom Highlight API Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `::highlight()` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `CSS` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `Highlight` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

Table 64. Custom Highlight API Level 1 support

### Custom Properties Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `--*` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `var(--*)` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 65. Custom Properties for Cascading Variables Level 1 support

### Custom Properties Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Variable units` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 66. Custom Properties for Cascading Variables Level 2 support

### Display Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |

Table 67. Display Level 3 support

### Display Level 4

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `reading-flow` | No | No | No | No | No | No | No | No | No | No | No | No |
| `reading-order` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 68. Display Level 4 support

### Easing Functions Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `transition-timing-function` | Yes | Yes | No | Yes | Yes | No | No | No | No | No | No | No |

Table 69. Easing Functions Level 1 support

### Easing Functions Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `linear()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 70. Easing Functions Level 2 support

### Environment Variables Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `env()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |

Table 71. Environment Variables Level 1 support

### Exclusions Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `wrap-flow` | No | No | No | No | No | No | No | No | No | No | No | No |
| `wrap-through` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 72. Exclusions Level 1 support

### Fill and Stroke Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fill` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `fill-rule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `fill-break` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-color` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-image` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-origin` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-position` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-size` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-repeat` | No | No | No | No | No | No | No | No | No | No | No | No |
| `fill-opacity` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke-align` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-linecap` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke-linejoin` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `stroke-miterlimit` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke-break` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-dasharray` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke-dashoffset` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stroke-dash-corner` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-dash-justify` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-color` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-image` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-origin` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-position` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-size` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-repeat` | No | No | No | No | No | No | No | No | No | No | No | No |
| `stroke-opacity` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 73. Fill and Stroke Level 3 support

## Filter Effects

The Samsung TV Web engine supports a variety of filter effects.

### Filter Effects Level 1

The following table lists support for [CSS Filter Effects Level 1](https://www.w3.org/TR/filter-effects/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `filter` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `flood-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `flood-opacity` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes | Yes | Yes |
| `color-interpolation-filters` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `lighting-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 74. Filter Effects Level 1 support

### Filter Effects Level 2

The following table lists support for [CSS Filter Effects Level 2](https://drafts.fxtf.org/filter-effects-2) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `backdrop-filter` | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No |

Table 75. Filter Effects Level 2 support

### Flexible Box Layout Level 1

The following table lists support for [CSS Flexible Box Layout Level 1](https://www.w3.org/TR/css-flexbox-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `align-content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `align-items` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `align-self` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `display` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `flex` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `flex-basis` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `flex-direction` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `flex-flow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `flex-grow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `flex-shrink` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `flex-wrap` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `justify-content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `min-height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `min-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `order` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 76. Flexible Box Layout Level 1 support

### Font Loading Level 3

The following table lists support for [CSS Font Loading Level 3](https://www.w3.org/TR/css-font-loading-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FontFace` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `FontFaceFeatures` | No | No | No | No | No | No | No | No | No | No | No | No |
| `FontFaceVariationAxis` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `FontFacePalettes` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `FontFacePalette` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `FontFaceSet` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `FontFaceSetLoadEvent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Document` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 77. Font Loading Level 3 support

### Fonts Level 3

The following table lists support for [CSS Fonts Level 3](https://www.w3.org/TR/css-fonts-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font-variant` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `font-stretch` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `font-size-adjust` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `font-synthesis` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `font-kerning` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `font-variant-position` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `font-variant-ligatures` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No |
| `font-variant-caps` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `font-variant-numeric` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `font-variant-east-asian` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | No | No |
| `font-feature-settings` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | No | No |
| `@font-face/src` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | Yes | Yes |
| `@font-face/font-family` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | Yes | Yes |
| `@font-face/font-style` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | Yes | Yes |
| `@font-face/font-weight` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | Yes | Yes |
| `@font-face/font-stretch` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | No | No |
| `@font-face/font-feature-settings` | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | No | No | No |
| `@font-face/font-variation-settings` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/unicode-range` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `@font-face` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `CSSFontFaceRule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 78. Fonts Level 3 support

### Fonts Level 4

The following table lists support for [CSS Fonts Level 4](https://www.w3.org/TR/css-fonts-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `system-ui` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `emoji` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `math` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `generic(fangsong)` | No | No | No | No | No | No | No | No | No | No | No | No |
| `generic(kai)` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `generic(khmer-mul)` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `generic(nastaliq)` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `ui-serif` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ui-sans-serif` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ui-monospace` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ui-rounded` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `xxx-large` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `math in font-size` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `arbitrary font weights` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `angle for oblique` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `font-variant functions and keywords` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `font-variant-alternatives` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `font-variant-emoji` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `font-variation-settings` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `font-feature-settings` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `font-language-override` | No | No | No | No | No | No | No | No | No | No | No | No |
| `font-sythesis-weight` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `font-sythesis-style` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No | No |
| `font-sythesis-small-caps` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `font-sythesis` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `font-optical-sizing` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `font-pallete` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `@font-face/ascent-override` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@font-face/descent-override` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@font-face/line-gap-override` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@font-face/font-named-instance` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/font-display` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `@font-face/font-stretch` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `@font-face/font-style` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `@font-face/font-variation-settings` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `@font-face/font-weight` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `@font-face/src` | Yes | Yes<br>(partially) | Yes | Yes | No | No | No | No | No | No | No | No |
| `@font-feature-values/font-display` | Yes | No | No | Yes | No | No | No | No | No | No | No | No |
| `@font-feature-values` | Yes | Yes | No | Yes | No | No | No | No | No | No | No | No |
| `@font-palette-values` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `CSSRule` | Yes | Yes | No | Yes | No | No | No | No | No | No | No | No |
| `CSSFontFeatureValuesRule` | Yes | No | No | Yes | No | No | No | No | No | No | No | No |
| `CSSFontFeatureValuesMap` | Yes | No | No | Yes | No | No | No | No | No | No | No | No |
| `CSSFontPaletteValuesRule` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |

Table 79. Fonts Level 4 support

### Fonts Level 5

The following table lists support for [CSS Fonts Level 5](https://www.w3.org/TR/css-fonts-5/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `font-size-adjust` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/ascent-override` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/descent-override` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/font-size` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/line-gap-override` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/size-adjust` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `@font-face/subscript-position-override` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/subscript-size-override` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/superscript-size-override` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@font-face/superscript-position-override` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 80. Fonts Level 5 support

### Form Control Styling Level 1

The following table lists support for [CSS Form Control Styling Level 1](https://www.w3.org/TR/css-forms-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `control-value()` | No | No | No | No | No | No | No | No | No | No | No | No |
| `appearance` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `slider-orientation` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:picker()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:picker-icon` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:checkmark` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:slider-thumb` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:slider-track` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:fill` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:field-text` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:clear-icon` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:step-control` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:step-up` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:step-down` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:field-component` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:field-separator` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:color-swatch` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `:low-value` | No | No | No | No | No | No | No | No | No | No | No | No |
| `:high-value` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `:optimal-value` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 81. Form Control Styling Level 1 support

### Fragmentation Level 3

The following table lists support for [CSS Fragmentation Level 3](https://www.w3.org/TR/css-break-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `break-before` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |
| `break-after` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |
| `break-inside` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |
| `box-decoration-break` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 82. Fragmentation Level 3 support

### Fragmentation Level 4

The following table lists support for [CSS Fragmentation Level 4](https://www.w3.org/TR/css-break-4) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `always` | No | No | No | No | No | No | No | No | No | No | No | No |
| `all` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `margin-break` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 83. Fragmentation Level 4 support

### Fullscreen API

The following table lists support for [CSS Fullscreen API](https://fullscreen.spec.whatwg.org/) CSS selectors.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `::backdrop` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 84. Fullscreen API selectors support

### Functions and Mixins

The following table lists support for [CSS Functions and Mixins](https://drafts.csswg.org/css-mixins-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@function` | No | No | No | No | No | No | No | No | No | No | No | No |
| `CSSFunctionRule` | No | No | No | No | No | No | No | No | No | No | No | No |

Table 85. Functions and Mixins support

### Gap Decorations Level 1

The following table lists support for [CSS Gap Decorations Level 1](https://www.w3.org/TR/css-gaps-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `column-rule-break` | No | No | No | No | No | No | No | No | No | No | No | No |
| `row-rule-break` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rule-break` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-rule-outset` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `row-rule-outset` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rule-outset` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rule-paint-order` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-rule-color` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `row-rule-color` | No | No | No | No | No | No | No | No | No | No | No | No |
| `rule-color` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-rule-style` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `row-rule-style` | No | No | No | No | No | No | No | No | No | No | No | No |
| `rule-style` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-rule-width` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `row-rule-width` | No | No | No | No | No | No | No | No | No | No | No | No |
| `rule-width` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-rule` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `row-rule` | No | No | No | No | No | No | No | No | No | No | No | No |
| `rule` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 86. Gap Decorations Level 1 support

### Generated Content Level 3

The following table lists support for [CSS Generated Content Level 3](https://www.w3.org/TR/css-content-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `quotes` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | Yes | Yes |
| `content` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | Yes | Yes |

Table 87. Generated Content Level 3 support

### Grid Layout Level 1

The following table lists support for [CSS Grid Layout Level 1](https://www.w3.org/TR/css-grid-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-template-columns` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-template-rows` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-template-areas` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-template` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-auto-columns` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-auto-rows` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-auto-flow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-row-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-column-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-row-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-column-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-column` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-row` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-area` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-column-gap` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-row-gap` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `grid-gap` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 88. Grid Layout Level 1 support

### Grid Layout Level 2

The following table lists support for [CSS Grid Layout Level 2](https://www.w3.org/TR/css-grid-2/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `grid-template-columns` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `grid-template-rows` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 89. Grid Layout Level 2 support

### Grid Layout Level 3

The following table lists support for [CSS Grid Layout Level 3](https://drafts.csswg.org/css-grid-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `grid` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `grid-template-columns` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `grid-template-rows` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `masonry-auto-flow` | No | No | No | No | No | No | No | No | No | No | No | No |

Table 90. Grid Layout Level 3 support

### HTML Living Standard

The following table lists support for [CSS HTML Living Standard](https://html.spec.whatwg.org/multipage/semantics-other.html#selector-autofill) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `:autofill` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `:popover-open` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `:state()` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 91. HTML Living Standard support

### Images Level 3

The following table lists support for [CSS Images Level 3](https://www.w3.org/TR/css-images/)  features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `linear-gradient()` | Yes | Yes<br>(partially) | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `radial-gradient()` | Yes | Yes<br>(partially) | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `repeating-linear-gradient()` | Yes | Yes<br>(partially) | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `repeating-radial-gradient()` | Yes | Yes<br>(partially) | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `object-fit` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `object-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `image-orientation` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `image-rendering` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |

Table 92. Images Level 3 support

### Images Level 4

The following table lists support for [CSS Images Level 4](https://www.w3.org/TR/css-images-4/)  features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `linear-gradient()` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `linear-gradient() color interpolation` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `radial-gradient()` | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No |
| `radial-gradient() color interpolation` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `conic-gradient()` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |
| `conic-gradient() color interpolation` | Yes | Yes<br>(partially) | No | No | No | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |
| `repeating-conic-gradient()` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `image()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `image-set()` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No |
| `element()` | Yes | No | No | No | No | Yes<br>(partially) | No | No | No | No | No | No |
| `cross-fade()` | Yes | No | No | No | No | Yes<br>(partially) | No | No | No | No | No | No |
| `image-resolution` | Yes | No | No | No | No | Yes<br>(partially) | No | No | No | No | No | No |
| `CSS` | Yes | No | No | No | No | Yes<br>(partially) | No | No | No | No | No | No |

Table 93. Images Level 4 support

### Image Level 5

The following table lists support for [CSS Image Level 5](https://drafts.csswg.org/css-images-5) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `object-view-box` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

Table 94. Image Level 5 support

### Inline Layout Level 3

The following table lists support for [CSS Inline Layout Level 3](https://www.w3.org/TR/css-inline-3) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `alignment-baseline` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `baseline-shift` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `baseline-source` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `dominant-baseline` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `initial-letter` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `initial-letter-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `initial-letter-wrap` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `inline-sizing` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `line-fit-edge` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-box` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-box-edge` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-box-trim` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `vertical-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 95. Inline Layout Level 3 support

### Layout API Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display` | No | No | No | No | No | No | No | No | No | No | No | No |
| `CSS` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Worklet` | Yes | No | No | No | No | No | No | No | No | No | No | No |

### Line Grid Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `box-snap` | No | No | No | No | No | No | No | No | No | No | No | No |
| `line-grid` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `line-snap` | Yes | No | No | No | No | No | No | No | No | No | No | No |

### Linked Parameters

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `url() with param()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `link-parameters` | Yes | No | No | No | No | No | No | No | No | No | No | No |

### Lists and Counters Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `list-style-type` | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `marker-side` | No | No | No | No | No | No | No | No | No | No | No | No |
| `counter-reset` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `counter-set` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `counter-increment` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `content` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

### Logical Properties and Values Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `caption-side` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `float` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `clear` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `text-align` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `block-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `inline-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `min-block-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `min-inline-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `max-block-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `max-inline-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `margin-block` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `margin-block-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `margin-block-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `margin-inline` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `margin-inline-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `margin-inline-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `inset` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-block` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-block-start` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-block-end` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-inline` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-inline-start` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `inset-inline-end` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `padding-block` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `padding-block-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `padding-block-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `padding-inline` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `padding-inline-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `padding-inline-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-block-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-start-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-start-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-start-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-end-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-end-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-end-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-width` | Yes | Yes | Yes | Yes | No | No | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-style` | Yes | Yes | Yes | Yes | No | No | Yes | No | Yes | Yes | Yes | Yes |
| `border-block-color` | Yes | Yes | Yes | Yes | No | No | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline` | Yes | Yes | Yes | Yes | No | No | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-start-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-start-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-start-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-end-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-end-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-end-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Yes | Yes | Yes | Yes |
| `border-inline-width` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-inline-style` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-inline-color` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-start-start-radius` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-start-end-radius` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-end-start-radius` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-end-end-radius` | Yes | Yes | Yes | Yes | No | No | No | No | Yes | Yes | Yes | Yes |
| `margin` | Yes | No | No | No | No | No | No | No | Yes | Yes | Yes | Yes |
| `padding` | Yes | No | No | No | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-color` | Yes | No | No | No | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-style` | Yes | No | No | No | No | No | No | No | Yes | Yes | Yes | Yes |
| `border-width` | Yes | No | No | No | No | No | No | No | Yes | Yes | Yes | Yes |

### Masking Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `clip-path` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `clip-rule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `mask-image` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `mask-mode` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `mask-repeat` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `mask-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `mask-clip` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `mask-origin` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `mask-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `mask-composite` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `mask` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `mask-border-source` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-border-slice` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-border-width` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-border-outset` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-border-repeat` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-border` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mask-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

### MathML Core

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `text-transform` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `font-size` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `math-style` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `math-shift` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `math-depth` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

### Media Queries Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Syntax` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `device-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `device-height` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `orientation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `aspect-ratio` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `device-aspect-ratio` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `color-index` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `monochrome` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `resolution` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `scan` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `grid` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

### Media Queries Level 4

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Syntax` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `resolution` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `hover` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `any-hover` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `pointer` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `any-pointer` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `update` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `overflow-block` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `overflow-inline` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `color-gamut` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `aspect-ratio` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `device-aspect-ratio` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

### Media Queries Level 5

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display-mode` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `prefers-reduced-motion` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `prefers-reduced-transparency` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `prefers-contrast` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `prefers-color-scheme` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `prefers-reduced-data` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `scripting` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `environment-blending` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `forced-colors` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `dynamic-range` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `horizontal-viewport-segments` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `vertical-viewport-segments` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `inverted-colors` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `nav-controls` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `video-color-gamut` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `video-dynamic-range` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

### Mobile Text Size Adjustment Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text-size-adjust` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

### Motion Path Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `offset-anchor` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `offset-distance` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `offset-path` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |
| `offset-position` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `offset-rotate` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `offset` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |

### Multi-column Layout Level 1

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `column-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-count` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `columns` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) |
| `column-rule-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-rule-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-rule-width` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-rule` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-span` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `column-fill` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |

### Multi-column Layout Level 2

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `column-height` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-wrap` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `column-span` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `::column` | Yes | No | No | No | No | No | No | No | No | No | No | No |

### Namespaces Level 3

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@namespace` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 110. Namespaces Level 3 support

### Nesting

The following table lists support for [CSS Nesting](https://www.w3.org/TR/css-nesting-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.5<br>(2019) | Tizen 5.0<br>(2018) | Tizen 4.0<br>(2017) | Tizen 3.0<br>(2016) | Tizen 2.4<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CSSStyleRule` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 111. Nesting support

### Object Model

The following table lists support for [CSS Object Model](https://www.w3.org/TR/cssom-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `CSS` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `StyleSheet` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSStyleSheetList` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Document` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Element` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Window` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `MediaList` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSRuleList` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSRule` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSStyleRule` | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `CSSGroupingRule` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSPageRule` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `CSSMarginRule` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `CSSNamespaceRule` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSStyleDeclaration` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 112. Object Model support

### Overflow Level 3

The following table lists support for [CSS Overflow Level 3](https://www.w3.org/TR/css-overflow-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `block-ellipsis` | No | No | No | No | No | No | No | No | No | No | No | No |
| `line-clamp` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `max-lines` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-x` | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `overflow-y` | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `overflow-inline` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-block` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin` | Yes | Yes | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No |
| `continue` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `scrollbar-gutter` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |

Table 113. Overflow Level 3 support

### Overflow Level 4

The following table lists support for [CSS Overflow Level 4](https://www.w3.org/TR/css-overflow-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `overflow-clip-margin-top` | No | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-right` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-bottom` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-left` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-block-start` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-inline-start` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-block-end` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-inline-end` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-block` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `overflow-clip-margin-inline` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 114. Overflow Level 4 support

### Overflow Level 5

The following table lists support for [CSS Overflow Level 5](https://www.w3.org/TR/css-overflow-5) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scroll-marker-group` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `scroll-marker` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `scroll-marker-group` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `target-current` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 115. Overflow Level 5 support

### Overscroll Behavior Level 1

The following table lists support for [CSS Overscroll Behavior Level 1](https://www.w3.org/TR/css-overscroll-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `overscroll-behavior` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `overscroll-behavior-x` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `overscroll-behavior-y` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `overscroll-behavior-inline` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `overscroll-behavior-block` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 116. Overscroll Behavior Level 1 support

### Paged Media Level 3

The following table lists support for [CSS Paged Media Level 3](https://www.w3.org/TR/css-page-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `page` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `@page/size` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `@page/page-orientation` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `@page/marks` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@page/bleed` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `@page` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |

Table 117. Paged Media Level 3 support

### Painting API Level 1

The following table lists support for [CSS Painting API Level 1](https://www.w3.org/TR/css-paint-api-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `paint()` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |
| `CSS` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `Worklet` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |

Table 118. Painting API Level 1 support

### Pointer Events Level 1

The following table lists support for [CSS Pointer Events Level 1](https://www.w3.org/TR/pointerevents1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `touch-action` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 119. Pointer Events Level 1 support

### Pointer Events Level 3

The following table lists support for [CSS Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `touch-action` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 120. Pointer Events Level 3 support

### Positioned Layout Level 3

The following table lists support for [CSS Positioned Layout Level 3](https://www.w3.org/TR/css-position-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `inset` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-block` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-inline` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-block-start` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-block-end` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-inline-start` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `inset-inline-end` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |

Table 121. Positioned Layout Level 3 support

### Properties and Values API Level 1

The following table lists support for [CSS Properties and Values API Level 1](https://www.w3.org/TR/css-properties-values-api-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `@property --foo/syntax` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `@property --foo/inherits` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `@property --foo/initial-value` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `@property` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSS` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSPropertyRule` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 122. Properties and Values API Level 1 support

### Pseudo-Elements Level 4

The following table lists support for [CSS Pseudo-Elements Level 4](https://www.w3.org/TR/css-pseudo-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `::first-letter::prefix` | No | No | No | No | No | No | No | No | No | No | No | No |
| `::first-letter::postfix` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `::selection` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::search-text` | No | No | No | No | No | No | No | No | No | No | No | No |
| `::target-text` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `::spelling-error` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `::grammar-error` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `::marker` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No | No |
| `::placeholder` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::file-selector-button` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `::detials-content` | No | No | No | No | No | No | No | No | No | No | No | No |
| `Element` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSPseudoElement` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 123. Pseudo-Elements Level 4 support

### Regions Level 1

The following table lists support for [CSS Regions Level 1](https://www.w3.org/TR/css-regions-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `flow-from` | No | No | No | No | No | No | No | No | No | No | No | No |
| `flow-into` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `region-fragment` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Document` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Element` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `NamedFlowMap` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `NamedFlow` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 124. Regions Level 1 support

### Resize Observer

The following table lists support for [CSS Resize Observer](https://www.w3.org/TR/resize-observer-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ResizeObserver` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ResizeObserverEntry` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `ResizeObserverSize` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 125. Resize Observer support

### Rhythmic Sizing

The following table lists support for [CSS Rhythmic Sizing](https://www.w3.org/TR/css-rhythm-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `line-height-step` | No | No | No | No | No | No | No | No | No | No | No | No |
| `block-step-size` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `block-step-insert` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `block-step-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `block-step-round` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `block-step` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 126. Rhythmic Sizing support

### Ruby Layout Level 1

The following table lists support for [CSS Ruby Layout Level 1](https://www.w3.org/TR/css-ruby-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `ruby-position` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `ruby-merge` | No | No | No | No | No | No | No | No | No | No | No | No |
| `ruby-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `ruby-overhang` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 127. Ruby Layout Level 1 support

### Scoping Level 1

The following table lists support for [CSS Scoping Level 1](https://www.w3.org/TR/css-scoping-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `:host` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `:host()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `:host-context()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `::slotted()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `::has-slotted` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 128. Scoping Level 1 support

### Scroll Anchoring Level 1

The following table lists support for [CSS Scroll Anchoring Level 1](https://www.w3.org/TR/css-scroll-anchoring-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `overflow-anchor` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 129. Scroll Anchoring Level 1 support

### Scroll Snap Level 1

The following table lists support for [CSS Scroll Snap Level 1](https://www.w3.org/TR/css-scroll-snap-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scroll-margin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-block` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-block-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-block-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-inline` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-inline-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-inline-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-margin-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |
| `scroll-padding-block` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-block-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-block-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-bottom` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-inline` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-inline-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-inline-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-left` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-right` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-padding-top` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-snap-align` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-snap-stop` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |
| `scroll-snap-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No |

Table 130. Scroll Snap Level 1 support

### Scroll Snap Level 2

The following table lists support for [CSS Scroll Snap Level 2](https://drafts.csswg.org/css-scroll-snap-2) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scroll-start-target` | No | No | No | No | No | No | No | No | No | No | No | No |
| `snapped` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `snapped-x` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `snapped-y` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `snapped-inline` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `snapped-block` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `SnapEvent` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Element` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 131. Scroll Snap Level 2 support

### Scroll-driven Animations

The following table lists support for [CSS Scroll-driven Animations](https://www.w3.org/TR/scroll-animations-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scroll()` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `view()` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `animation-range` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `animation-range-start` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `animation-range-end` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `scroll-timeline` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `scroll-timeline-axis` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `scroll-timeline-name` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `view-timeline` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `view-timeline-axis` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `view-timeline-inset` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `view-timeline-name` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `timeline-scope` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `ScrollTimeline` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `ViewTimeline` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |

Table 132. Scroll-driven Animations support

### Scrollbars Level 1

The following table lists support for [CSS Scrollbars Level 1](https://www.w3.org/TR/css-scrollbars-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `scrollbar-color` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `scrollbar-width` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 133. Scrollbars Level 1 support

### Selectors Level 3

The following table lists support for [CSS Selectors Level 3](https://www.w3.org/TR/selectors-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Sibling combinators` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::before` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::after` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::first-letter` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `::first-line` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `[att^=val]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `[att*=val]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `[att$=val]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Namespaces` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:target` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:enabled` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:disabled` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:checked` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:indeterminate` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:root` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:nth-child` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:nth-last-child` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:nth-of-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:nth-last-of-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:last-child` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:only-child` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:first-of-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:last-of-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:only-of-type` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:empty` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `:not()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 134. Selectors Level 3 support

### Selectors Level 4

The following table lists support for [CSS Selectors Level 4](https://www.w3.org/TR/selectors-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `:indeterminate` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:blank` | No | No | No | No | No | No | No | No | No | No | No | No |  |
| `:placeholder-shown` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |  |
| `:default` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:valid` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:invalid` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:in-range` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:out-of-range` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:user-invalid` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |  |
| `:required` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:optional` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:user-valid` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |  |
| `:read-only` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:read-write` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:autofill` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:focus-visible` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |  |
| `:focus-within` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:current` | No | No | No | No | No | No | No | No | No | No | No | No |  |
| `:current()` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:past` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |  |
| `:future` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |  |
| `:playing` | No | No | No | No | No | No | No | No | No | No | No | No |  |
| `:paused` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:muted` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:volume-locked` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:seeking` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:buffering` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:stalled` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:modal` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |  |
| `:fullscreen` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |  |
| `:picture-in-picture` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |  |
| `:scope` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |  |
| `:any-link` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |  |
| `:local-link` | No | No | No | No | No | No | No | No | No | No | No | No |  |
| `:target-within` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:lang()` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:not()` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |  |
| `:where()` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |  |
| `:is()` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |  |
| `:has()` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |  |
| `:defined` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| `:nth-child()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |  |
| `:nth-last-child()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No | ^^ |
| `\|\|` | Yes | No | No | No | No | No | No | No | No | No | No | No | ^^ |
| `:nth-col()` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `:nth-last-col()` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `[att^=val i]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| `[att*=val i]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| `[att$=val i]` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |  |
| `[att^=val s]` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `[att*=val s]` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |
| `[att$=val s]` | Yes | No | No | No | No | No | No | No | No | No | No | No |  |

Table 135. Selectors Level 4 support

**Note**: The descendant combinators from Level 4 are not supported.

### Selector Level 5

The following table lists support for [CSS Selector Level 5](https://drafts.csswg.org/selectors-5) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `local-link()` | No | No | No | No | No | No | No | No | No | No | No | No |
| `state()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Reference selector` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 136. Selector Level 5 support

### Shadow Parts

The following table lists support for [CSS Shadow Parts](https://www.w3.org/TR/css-shadow-parts-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `::part` | Yes | Yes<br>(partially) | Yes<br>(partially) | No | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No |
| `Element` | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No |

Table 137. Shadow Parts support

### Shapes Level 1

The following table lists support for [CSS Shapes Level 1](https://www.w3.org/TR/css-shapes-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `shape-outside` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `shape-image-threshold` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `shape-margin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 138. Shapes Level 1 support

### Shapes Level 2

The following table lists support for [CSS Shapes Level 2](https://drafts.csswg.org/css-shapes-2/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `shape-inside` | No | No | No | No | No | No | No | No | No | No | No | No |
| `shape-padding` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 139. Shapes Level 2 support

### Spatial Navigation Level 1

The following table lists support for [CSS Spatial Navigation Level 1](https://www.w3.org/TR/css-nav-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `spatial-navigation-action` | No | No | No | No | No | No | No | No | No | No | No | No |
| `spatial-navigation-contain` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `spatial-navigation-function` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Window` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Element` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `NavigationEvent` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 140. Spatial Navigation Level 1 support

### Speech Level 1

The following table lists support for [CSS Speech Level 1](https://www.w3.org/TR/css-speech-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cue` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `cue-before` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `cue-after` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `pause` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `pause-before` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `pause-after` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rest` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rest-before` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rest-after` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `speak` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `speak-as` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-balance` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-duration` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-family` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-pitch` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-range` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-rate` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-rate` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-stress` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `voice-volume` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 141. Speech Level 1 support

### SVG 2 Coordinate Systems, Transformations, and Units

The following table lists support for [CSS SVG 2 Coordinate Systems, Transformations, and Units](https://www.w3.org/TR/SVG2/coords.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `vector-effect` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |

Table 142. SVG 2 Coordinate Systems, Transformations, and Units support

### SVG 2 Geometry Properties

The following table lists support for [CSS SVG 2 Geometry Properties](https://www.w3.org/TR/SVG/geometry.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cx` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `cy` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `r` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `rx` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No |
| `ry` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | No | No |
| `x` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `y` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 143. SVG 2 Geometry Properties support

### SVG 2 Paint Servers

The following table lists support for [CSS SVG 2 Paint Servers](http://www.w3.org/TR/SVG2/pservers.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `stop-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `stop-opacity` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |

Table 144. SVG 2 Paint Servers support

### SVG 2 Painting

The following table lists support for [CSS SVG 2 Painting](https://www.w3.org/TR/SVG2/painting.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `color-interpolation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `color-rendering` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `marker` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `marker-end` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `marker-mid` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `marker-start` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `paint-order` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `shape-rendering` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `text-rendering` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 145. SVG 2 Painting support

### SVG 2 Paths

The following table lists support for [CSS SVG 2 Paths](https://www.w3.org/TR/SVG2/paths.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `d` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No |

Table 146. SVG 2 Paths support

### SVG 2 Scripting and Interactivity

The following table lists support for [CSS SVG 2 Scripting and Interactivity](https://www.w3.org/TR/SVG2/interact.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `pointer-events` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 147. SVG 2 Scripting and Interactivity support

### SVG 2 Text

The following table lists support for [CSS SVG 2 Text](https://www.w3.org/TR/SVG2/text.html) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `shape-subtract` | No | No | No | No | No | No | No | No | No | No | No | No |
| `text-anchor` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `text-decoration-fill` | No | No | No | No | No | No | No | No | No | No | No | No |
| `text-decoration-stroke` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 148. SVG 2 Text support

### Text Decoration Level 3

The following table lists support for [CSS Text Decoration Level 3](https://www.w3.org/TR/css-text-decor-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text-decoration` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-decoration-line` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-decoration-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-decoration-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-underline-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No |
| `text-emphasis-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-emphasis-color` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-emphasis` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `text-emphasis-position` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-shadow` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 149. Text Decoration Level 3 support

### Text Decoration Level 4

The following table lists support for [CSS Text Decoration Level 4](https://www.w3.org/TR/css-text-decor-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text-decoration` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `text-decoration-skip` | No | No | No | No | No | No | No | No | No | No | No | No |
| `text-decoration-skip-box` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-decoration-skip-ink` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `text-decoration-skip-self` | No | No | No | No | No | No | No | No | No | No | No | No |
| `text-decoration-skip-spaces` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-decoration-trim` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-underline-offset` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `text-underline-position` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `text-decoration-thickness` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |
| `text-shadow` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 150. Text Decoration Level 4 support

### Text Level 3

The following table lists support for [CSS Text Level 3](https://www.w3.org/TR/css-text/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `text-transform` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `tab-size` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `line-break` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `word-break` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) |
| `white-space` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `hyphens` | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `overflow-wrap` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `word-wrap` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `text-align` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `text-align-all` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-align-last` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes | No |
| `text-justify` | Yes | No | No | No | No | No | No | No | No | No | Yes | No |
| `word-spacing` | Yes | No | No | No | No | No | No | No | No | No | Yes | No |
| `text-indent` | Yes | No | No | No | No | No | No | No | No | No | Yes | No |
| `hanging-punctuation` | Yes | No | No | No | No | No | No | No | No | No | Yes | No |

Table 151. Text Level 3 support

### Text Level 4

The following table lists support for [CSS Text Level 4](https://www.w3.org/TR/css-text-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hyphenate-character` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `hyphenate-limit-chars` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `hyphenate-limit-last` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `hyphenate-limit-lines` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `hyphenate-limit-zone` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `letter-spacing` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `line-padding` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-align-all` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-autospace` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-group-align` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-justify` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-spacing` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-spacing-trim` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-wrap` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `text-wrap-mode` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-wrap-style` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `white-space` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `white-space-collapse` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `white-space-trim` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `word-break` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `word-space-transform` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `word-spacing` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `wrap-after` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `wrap-before` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `wrap-inside` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 152. Text Level 4 support

### Transforms Level 1

The following table lists support for [CSS Transforms Level 1](https://www.w3.org/TR/css-transforms/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `transform` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transform-origin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transform-box` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No |

Table 153. Transforms Level 1 support

### Transforms Level 2

The following table lists support for [CSS Transforms Level 2](https://www.w3.org/TR/css-transforms-2/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `translate` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `scale` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `rotate` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `transform` | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `transform-style` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `perspective` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `perspective-origin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `backface-visibility` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Table 154. Transforms Level 2 support

### Transitions

The following table lists support for [CSS Transitions](https://www.w3.org/TR/css-transitions/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `transition-property` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transition-duration` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transition-timing-function` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transition-delay` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `transition` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `TransitionEvent` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `Element` | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |

Table 155. Transitions support

### Transitions 2

The following table lists support for [CSS Transitions 2](https://drafts.csswg.org/css-transitions-2) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `transition-behavior` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `@starting-style` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `CSSStartingStyleRule` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `CSSTransition` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 156. Transitions 2 support

### Typed OM Level 1

The following table lists support for [CSS Typed OM Level 1](https://drafts.css-houdini.org/css-typed-om-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Element` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `StylePropertyMapReadOnly` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `StylePropertyMap` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSStyleValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSUnparsedValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSVariableReferenceValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSKeywordValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSNumericaValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSUnitValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathSum` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathProduct` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathNegate` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathInvert` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathMin` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathMax` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMathClamp` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `CSSNumericArray` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSS` | Yes | Yes | Yes | Yes<br>(partially) | Yes | No | No | No | No | No | No | No |
| `CSSTransformValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSTransformComponent` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSTranslate` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSRotate` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSScale` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSSkew` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSSkewX` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSSkewY` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSPerspective` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSMatrixComponent` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSImageValue` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `CSSColorValue` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSRGB` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSHSL` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSHWB` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSLab` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSLCH` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSLCH` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSOKLab` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSOKLCH` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSColor` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 157. Typed OM Level 1 support

### Values and Units Level 3

The following table lists support for [CSS Values and Units Level 3](https://www.w3.org/TR/css3-values/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rem` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `ch` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `vw` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `vh` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `vmin` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `vmax` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `Q` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No | No |
| `calc()` | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No |
| `calc() in other functions` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `transform` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 158. Values and Units Level 3 support

### Values and Units Level 4

The following table lists support for [CSS Values and Units Level 4](https://www.w3.org/TR/css-values-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ex` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `rex` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `cap` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `rcap` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `rch` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `ic` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `ric` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `lh` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `rlh` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `svh` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `lvh` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `dvh` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `svw` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `lvw` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `dvw` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `dvmin` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `dvmax` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `vb` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `vi` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `svb` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `dvi` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `lvd` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `lvi` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `svi` | Yes | Yes | Yes | No | No | No | No | No | No | No | No | No |
| `min()` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `max()` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `clamp()` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `calc()` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `round()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mod()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `rem()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `sin()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `cos()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `tan()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `asin()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `acos()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `atan()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `atan2()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `pow()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `sqrt()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `hypot()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `log()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `exp()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `abs()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `sign()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `e` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `pi` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `infinity` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `-infinity` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `NaN` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 159. Values and Units Level 4 support

### Values and Units Level 5

The following table lists support for [CSS Values and Units Level 5](https://www.w3.org/TR/css-values-5) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `calc-size()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `calc-size() in max-width or max-height` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `calc-size() in flex-basis` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `attr()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `first-valid()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `progress()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `media-progress()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `container-progress()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `calc-mix() with lenghts and percentages` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `calc-mix() with numners` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `color-mix()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `cross-fade()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `transform-mix()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mix() with lenghts and percentages` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mix() with numbers` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mix() with colors` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mix() with keywords` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `mix() with value lists` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `if()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `if() with numbers` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `if() with colors` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `if() with keywords` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `inherit()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `ident()` | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) | No | No | No | No | No | No | No |
| `random() with lengths` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `random() with degress` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `random-item() with lengths` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `random-item() with keywords` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `random-item() with functions` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `sibling-count()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `sibling-index()` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `toggle() with lengths and percentages` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `toggle() with keywords` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `toggle() with mixed values` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `Request URL modifiers` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `interpolate-size` | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No | No |

Table 160. Values and Units Level 5 support

### View Transitions Level 1

The following table lists support for [CSS View Transitions Level 1](https://www.w3.org/TR/css-view-transitions-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `view-transition-name` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `view-transition-` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `view-transition-group()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `view-transition-image-pair()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `view-transition-new()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `view-transition-old()` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `Document` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |
| `ViewTransition` | Yes | Yes | No | No | No | No | No | No | No | No | No | No |

Table 161. View Transitions Level 1 support

### View Transitions Level 2

The following table lists support for [CSS View Transitions Level 2](https://drafts.csswg.org/css-view-transitions-2) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `active-view-transition()` | No | No | No | No | No | No | No | No | No | No | No | No |
| `@view-transition` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSRule` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `CSSViewTransitionRule` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `PageRevealEvent` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 162. View Transitions Level 2 support

### Viewport Level 1

The following table lists support for [CSS Viewport Level 1](https://www.w3.org/TR/css-viewport-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `zoom` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Viewport` | No | No | No | No | No | No | No | No | No | No | No | No |

Table 163. Viewport Level 1 support

### Web Animations

The following table lists support for [CSS Web Animations](https://www.w3.org/TR/web-animations-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `Animation` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `AnimationTimeline` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `AnimationEffect` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `KeyframeEffect` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Element` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `Document` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `DocumentTimeline` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |
| `AnimationPlaybackEvent` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 164. Web Animations support

### Web Animations Level 2

The following table lists support for [CSS Web Animations Level 2](https://developer.samsung.com/smarttv/develop/specifications/***URL***) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `AnimationTimeline` | Yes | Yes<br>(partially) | No | No | No | No | No | No | No | No | No | No |
| `AnimationEffect` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `GroupEffect` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `AnimationNodeList` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `SequenceEffect` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `KeyframeEffect` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 165. Web Animations Level 2 support

### WebVTT

The following table lists support for [CSS Web Video Text Tracks Format (WebVTT)](https://www.w3.org/TR/webvtt1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `::cue` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `::cue()` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |
| `::cue-region` | No | Yes | No | No | No | No | No | No | No | No | No | No |
| `::cue-region()` | No | No | No | No | No | No | No | No | No | No | No | No |

Table 166. WebVTT support

### WebXR DOM Overlays

The following table lists support for [CSS WebXR DOM Overlays](https://www.w3.org/TR/webxr-dom-overlays-1) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `xr-overlay` | Yes | Yes | Yes | Yes | Yes | No | No | No | No | No | No | No |

Table 167. WebXR DOM Overlays support

### Will Change Level 1

The following table lists support for [CSS Will Change Level 1](https://www.w3.org/TR/css-will-change-1/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `will-change` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No |

Table 168. Will Change Level 1 support

### Writing Modes Level 3

The following table lists support for [CSS Writing Modes Level 3](https://www.w3.org/TR/css-writing-modes-3/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `unicode-bidi` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| `writing-mode` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |
| `text-orientation` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes<br>(partially) | Yes<br>(partially) | Yes<br>(partially) |
| `text-combine-upright` | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | No | No |

Table 169. Writing Modes Level 3 support

### Writing Modes Level 4

The following table lists support for [CSS Writing Modes Level 4](https://www.w3.org/TR/css-writing-modes-4/) features.

| Feature | Tizen 10.0<br>(2026) | Tizen 9.0<br>(2025) | Tizen 8.0<br>(2024) | Tizen 7.0<br>(2023) | Tizen 6.5<br>(2022) | Tizen 6.0<br>(2021) | Tizen 5.5<br>(2020) | Tizen 5.0<br>(2019) | Tizen 4.0<br>(2018) | Tizen 3.0<br>(2017) | Tizen 2.4<br>(2016) | Tizen 2.3<br>(2015) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `writing-mode` | Yes | No | No | No | No | No | No | No | No | No | No | No |
| `text-combine-upright` | Yes | No | No | No | No | No | No | No | No | No | No | No |

Table 170. Writing Modes Level 4 support

**Note**: You can check how well the Samsung devices support HTML5 by launching the Samsung Smart TV Internet at the Smart Hub and visiting  <http://html5test.com>.

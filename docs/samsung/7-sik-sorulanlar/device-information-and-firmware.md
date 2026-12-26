---
kaynak: https://developer.samsung.com/smarttv/develop/faq/device-information-and-firmware.html
indirilme: 2026-12-26
---

# Device Information and Firmware Q&A

The following questions are related to accessing device information and managing device firmware.

FAQ Search Form

Search

Q1. How do I retrieve the device ID (DUID)?

On a Samsung Smart TV, you can find the DUID by selecting "Menu > Support > Contact Samsung".

To retrieve the DUID from within your application, use the `getDuid()` method of the [ProductInfo API](../5-uygulama-gelistirme/productinfo-api.md).

TV

HTV

#duid

Q2. How do I retrieve the TV language setting?

You can retrieve the TV language setting through the JavaScript `navigator.language` property.

TV

HTV

#tv language setting

Q3. What is the user agent string returned by the TV?

The user agent string for Samsung TVs depends on the TV model year.

| Product | User Agent |
| --- | --- |
| 2017 models | Mozilla/5.0 (SMART-TV; LINUX; Tizen 3.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/3.0 TV Safari/538.1 |
| 2016 models | Mozilla/5.0 (SMART-TV; Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1 |
| 2015 models | Mozilla/5.0 (SMART-TV; Linux; Tizen 2.3) AppleWebkit/538.1 (KHTML, like Gecko) SamsungBrowser/1.0 TV Safari/538.1 |
| 2014 models | Mozilla/5.0 (SMART-TV; X11; Linux armv7l) AppleWebkit/537.42 (KHTML, like Gecko) Safari/537.42 |
| 2013 models | Mozilla/5.0 (SMART-TV;X11; Linux i686) AppleWebkit/535.20+ (KHTML, like Gecko) Version/5.0 Safari/535.20+ |
| 2012 models | Mozilla/5.0 (SMART-TV; X11; Linux i686) AppleWebKit/534.7 (KHTML, like Gecko) Version/5.0 Safari/534.7 |
| 2011 models | Mozilla/5.0 (SmartHub; SMART-TV; U; Linux/SmartTV) AppleWebKit/531.2 (KHTML, like Gecko) Web Browser/1.0 SmartTV Safari/531.2+ |

Table 1. User agent strings for Samsung TVs

For more information, see [Retrieving Platform Information](../5-uygulama-gelistirme/retrieving-platform-information.md).

TV

HTV

#user agent

Q4. How do I find the TV model code, and what does it mean?

To find the model code on the TV, in the Smart Hub, select "Settings > Support > About This TV". The model code is a string that specifies various TV characteristics.

The following table shows the information contained in the model code, and its sequence:

| Screen Technology | Region | Screen Size | Model Year | Screen Matrix | Series and Model |
| --- | --- | --- | --- | --- | --- |
| "H" (DLP)<br>"K" (OLED)<br>"L" (LCD)<br>"P" (Plasma)<br>"Q" (QLED)<br>"U" (LED) | "A" (Asia)<br>"E" (Europe)<br>"N" (North America) | Size in inches | "E" (2012)<br>"F" (2013)<br>"H" (2014)<br>"J" (2015)<br>"K" (2016)<br>"L" (2017)<br>"M" (2018) | None (FHD)<br>"P" (Plasma)<br>"Q" (QLED)<br>"S" (SUHD)<br>"U" (UHD) | Series and model number |

Table 2. Model code information

For example, the "UN40MU9000" model code defines a TV with the following characteristics:

- LED screen
- North America region
- 40-inch screen
- 2018 model year
- UHD screen matrix
- Series 9 model

TV

#model code

Q5. How do I retrieve the network adapter MAC address?

To retrieve the MAC address of a Smart TV, use the `getPropertyValue()` method of the [SystemInfo API](../5-uygulama-gelistirme/systeminfo-api.md) with the applicable network adapter property:

- For the Ethernet network adapter, use the `ETHERNET_NETWORK` property.
- For the Wi-Fi network adapter, use the `WIFI_NETWORK` property.

TV

HTV

#network adapter

#mac address

Q6. How do I retrieve the Smart Hub service country?

To retrive the Smart Hub country code, use the `getSystemConfig()` method of the [ProductInfo API](../5-uygulama-gelistirme/productinfo-api.md) with the `CONFIG_KEY_SERVICE_COUNTRY` key.

TV

HTV

#smart hub

#country code

Q7. Where can I find the latest TV firmware?

To download the latest TV firmware, on the [Samsung](https://samsung.com) Web site, find your TV model. On the TV model page, select "User manual & Downloads". The "Upgrade File" contains the latest TV firmware.

TV

HTV

#firmware upgrade

Q8. Is it possible to force a firmware update?

No, forcing firmware updates is not supported.

TV

HTV

#firmware update

Q9. Can I downgrade the TV firmware?

No. For security reasons, downgrading the TV firmware is not supported.

TV

HTV

#firmware downgrade

Q10. Can I restore the original factory settings on a Samsung TV, and does it change the DUID?

Since 2016 models, to reset the TV to original factory settings, in the Smart Hub, select "Settings > Self Diagnosis > Reset". The reset changes the DUID.

**Note**: The "Settings > Self Diagnosis > Reset Smart Hub" feature removes all Smart Hub and logged-in Samsung Account data from the TV. It does not change the DUID.

TV

#factory settings

Q11. How can I detect when the TV is about to be switched off?

It is not possible to detect when the user has clicked the TV power key. However, you can implement application behavior for the following related scenarios:

- To implement behavior when the application is closed, use the `window.onUnload()` event handler.
- To implement behavior when the application is hidden, such as when another application is launched, create a listener for the `visibilitychange` event.
  Since 2015 devices, if the user has switched on the "Instant On" TV feature, switching off the TV causes the application to hide, triggering the visibility change event listener.
  For more information, see [Monitoring Visibility Changes](../5-uygulama-gelistirme/multitasking.md).

TV

HTV

#power key

#visibility change

Q12. Can I retrieve information about the foreground application while my application is hidden?

No. While an application is hidden, it is paused and cannot retrieve any information about the foreground application.

TV

HTV

#foreground application

#hidden

Q13. Can I detect the currently-active TV tuner, such as cable or terrestrial TV?

No. Retrieving the currently-active TV tuner is not supported, since it depends on the TV broadcaster.

TV

HTV

#tv tuner

#cable tv

#terrestrial tv

Q14. How do I check whether the voice guide is enabled?

To retrieve the voice guide status:

- On Tizen, [check whether the voice guide is enabled](../5-uygulama-gelistirme/text-to-speech.md) using the `getMenuValue()` method with the `TvInfoMenuKey.VOICE_GUIDE_KEY` property:

  ```
  // Returns "true" if voice guide is enabled
  webapis.tvinfo.getMenuValue(webapis.tvinfo.TvInfoMenuKey.VOICE_GUIDE_KEY);
  ```
- On Samsung Legacy Platform, [check whether the voice guide is enabled](https://developer.samsung.com/SmartTV/develop/legacy-platform-library/tv-functionality/accessibility.html#1-1-voice-guide-status) with the `IsTTSEngineEnabled` property:

  ```
  // Returns "true" if voice guide is enabled
  webapis._plugin("RECOG", "IsTTSEngineEnabled")
  ```

TV

HTV

#voice guide

Q15. How do I change the Samsung Apps TV region on the TV?

Since 2013 TV models, to change the Samsung Apps TV region:

1. Factory reset and restart the TV.
2. On the Terms and Conditions page, click the following key sequence on the remote control: "Mute, Back, Volume Up, Channel Up, Mute"
3. Select the region you want.

TV

HTV

#region change

Q16. Which CPUs do Samsung Smart TVs use?

TV hardware is based on mobile technology, but for security reasons, the details are confidential.

TV

HTV

#cpu

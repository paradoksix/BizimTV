---
kaynak: https://developer.samsung.com/smarttv/develop/guides/fundamentals/retrieving-platform-information.html
indirilme: 2026-12-26
---

# Retrieving Platform Information

This topic describes how to retrieve platform information from a Samsung TV.

---

### Related Info

- [ProductInfo API](productinfo-api.md)
- [SystemInfo API](systeminfo-api.md)
- [W3C Web application APIs](https://www.w3.org/TR/html5/webappapis.html)

---

Some API specifications and features vary in implementation between Samsung TV model groups. To ensure that your application runs on various TV models, you need to retrieve the TV platform information and implement your application features accordingly.

Some API specifications and features vary in implementation between Samsung TV model groups. To ensure that your application runs on various TV models, you need to retrieve the TV platform information and implement your application features accordingly.

You can retrieve TV platform information in 3 ways:

- Using the Web standard [Navigator](https://www.w3.org/TR/html5/webappapis.html#the-navigator-object) interface, retrieve the user agent string for the device with the `userAgent` property:

  ```
  var userAgent = navigator.userAgent
  console.log(userAgent);
  ```

  The user agent string has the following structure:

  > `Mozilla/$(MOZILA_VER)`
  > `($(DEVICE_TYPE); $(OS); $(PLATFORM) $(PLATFORM_VER) $(COMPANY_NAME) $(MODEL_NAME))`
  > `AppleWebKit/$(APPLEWEBKIT_VER)`
  > `(KHTML, like Gecko)`
  > `$(APP_NAME)/$(APP_VER)`
  > `$(UX RECOMMENDED)`
  > `Safari/$(SAFARI_VER)`

  The following table lists the user agent string fields that have distinctive values for Samsung TVs.

| Field | Value | Requirement |
| --- | --- | --- |
| `$(DEVICE_TYPE)` | `“SMART-TV”` | Optional |
| `$(PLATFORM) $(PLATFORM_VER)` | `“Tizen xxx”` | Mandatory |
| `$(COMPANY_NAME)` | `“SAMSUNG”` | Optional |
| `$(MODEL_NAME)` | `“sdk”` for Samsung TV SDK | Optional |
| `$(APP_NAME)/$(APP_VER)` | Usually `“Version/xxx”` | Mandatory |
| `$(UX_RECOMMENDED)` | `“TV”` | Optional |

  Table 1. User agent field values

  The user agent strings for Samsung TVs are listed in the following table according to Tizen version and year models.

| Product | User Agent |
| --- | --- |
| **Tizen 10.0<br>(2026)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 10.0) AppleWebKit/537.36 (KHTML, like Gecko) 130.0.6723.116/10.0 TV Safari/537.36` |
| **Tizen 9.0<br>(2025)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 9.0) AppleWebKit/537.36 (KHTML, like Gecko) 120.0.6099.5/9.0 TV Safari/537.36` |
| **Tizen 8.0<br>(2024)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 8.0) AppleWebKit/537.36 (KHTML, like Gecko) 108.0.5359.1/8.0 TV Safari/537.36` |
| **Tizen 7.0<br>(2023)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) 94.0.4606.31/7.0 TV Safari/537.36` |
| **Tizen 6.5<br>(2022)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.5) AppleWebKit/537.36 (KHTML, like Gecko) 85.0.4183.93/6.5 TV Safari/537.36` |
| **Tizen 6.0<br>(2021)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) 76.0.3809.146/6.0 TV Safari/537.36` |
| **Tizen 5.5<br>(2020)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 5.5) AppleWebKit/537.36 (KHTML, like Gecko) 69.0.3497.106.1/5.5 TV Safari/537.36` |
| **Tizen 5.0<br>(2019)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/5.0 TV Safari/537.36` |
| **Tizen 4.0<br>(2018)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 4.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 TV Safari/537.36` |
| **Tizen 3.0<br>(2017)** | `Mozilla/5.0 (SMART-TV; LINUX; Tizen 3.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/3.0 TV Safari/538.1` |
| **Tizen 2.4<br>(2016)** | `Mozilla/5.0 (SMART-TV; Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1` |
| **Tizen 2.3<br>(2015)** | `Mozilla/5.0 (SMART-TV; Linux; Tizen 2.2) AppleWebkit/538.1 (KHTML, like Gecko) SamsungBrowser/1.0 TV Safari/538.1` |
| **TV SDK 5.1****(2014)** | `Mozilla/5.0 (SmartHub; SMART-TV; U; Linux/SmartTV+2014; Maple2012) AppleWebKit/537.42+ (KHTML, like Gecko) SmartTV Safari/537.42+` |
| **TV SDK 4.5<br>(2013)** | `Mozilla/5.0 (SmartHub; SMART-TV; U; Linux/SmartTV+2013; Maple2012) AppleWebKit/535.20+ (KHTML, like Gecko) SmartTV Safari/535.20+` |
| **TV SDK 4.0<br>(2012)** | `Mozilla/5.0 (SmartHub; SMART-TV; U; Linux/SmartTV; Maple2012) AppleWebKit/534.7 (KHTML, like Gecko) SmartTV Safari/534.7` |

  Table 2. User agent strings for Samsung TVs

  **Note**: Samsung Smart TVs support Tizen platform since 2015 year models.

**Operating System Upgrade**:

- Samsung Smart TV from the 2023 lineup onwards will support OS Upgrade.
  This means that the User Agent is not fixed and can be changed every year.
- For example, if an OS upgrade firmware is installed on a 2023 (Tizen 7.0) model,
  it can be installed as a Tizen 8.0 or later model firmware and User Agent will be updated.

- Using the Samsung Product API, retrieve information about the TV, such as the firmware version and the model, with the [ProductInfo API](productinfo-api.md):

  ```
  var firmware = webapis.productinfo.getFirmware();
  console.log(firmware);
  ```
  ```
  var model = webapis.productinfo.getModel();
  console.log(model);
  ```
- Using the Tizen API, retrieve the Tizen version with the [SystemInfo API](systeminfo-api.md):

  ```
  var capability = tizen.systeminfo.getCapability("http://tizen.org/feature/platform.version");
  console.log(capability);
  ```

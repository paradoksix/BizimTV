---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/websetting-api.html
indirilme: 2026-12-26
---

# WebSetting API

This WebSetting API defines a set of APIs that manages the setting states of the Web view in your Web application.

A Tizen Web application includes a web view and the properties below of the web view can be managed via the Web setting API:

- Delete all the cookies saved for the web view in the Web application.
- Set a custom user agent string of the web view in the Web application.

Note that all the settings using the Web setting API is bound to your application; thus, no other applications are affected via the Web setting API calls within your application.

For more information on the Web setting features, see [Web View Settings Guide](https://developer.tizen.org/development/guides/web-application/device-settings-and-systems/web-view-settings).

Since: 2.2

## Summary of Interfaces and Methods

| Interface | Method |
| --- | --- |
| [WebSettingObject](#WebSetting-WebSettingObject) |  |
| [WebSettingManager](#WebSetting-WebSettingManager) | void [setUserAgentString](#WebSetting-WebSettingManager-setUserAgentString) (DOMString userAgent, optional [SuccessCallback](tizen-api.md)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [removeAllCookies](#WebSetting-WebSettingManager-removeAllCookies) (optional [SuccessCallback](tizen-api.md)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback) |

## 1. Interfaces

### 1.1. WebSettingObject

This interface defines what is instantiated for the Web setting API by the *Tizen* object from the Tizen Platform.

```
[NoInterfaceObject] interface WebSettingObject {
  readonly attribute WebSettingManager websetting;
};
```
```
Tizen implements WebSettingObject;
```

Since: 2.2

*tizen.websetting* object is available to manage the settings of the Web view in your Web application.

### 1.2. WebSettingManager

This is the top-level interface for the WebSetting API that managed the settings of the Web view in your Web application.

```
[NoInterfaceObject] interface WebSettingManager {

void setUserAgentString(DOMString userAgent,
            optional SuccessCallback? successCallback,
            optional ErrorCallback? errorCallback) raises (WebAPIException);

void removeAllCookies(optional SuccessCallback? successCallback,
            optional ErrorCallback? errorCallback) raises (WebAPIException);

};
```

#### Methods

**setUserAgentString**

Sets the custom user agent string for your Web application.

```
void setUserAgentString(DOMString userAgent, optional SuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

Since: 2.2

This method allows the user to set the user agent string of the Web view in the Web application. By default, the Web view in your application has the same user agent string as the Tizen browser on the device.

The *ErrorCallback* is launched with these error types:

- UnknownError - If any error occurs while setting the user agent string.
- InvalidValuesError - If any of the input parameters contain an invalid value.

Parameters:

- userAgent: User agent to set for the Web view in your Web application.
- successCallback *[optional]* *[nullable]*: To be invoked if the requested setting operation succeeds.
- errorCallback *[optional]* *[nullable]*: To be invoked if the requested setting operation fails.

Exceptions:

- WebAPIException
  - with error type TypeMismatchError, if any input parameter is not compatible with the expected type for that parameter.

Code example:

```
function successCallback() {
    console.log("The requested user agent string has just been set successfully.");
}

tizen.websetting.setUserAgentString("the new user agent string to set", successCallback);
```

**removeAllCookies**

Removes all the cookies saved for the Web view in your Web application.

```
void removeAllCookies(optional SuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

Since: 2.2

The Web view in your Web application can store cookies like a browser. This method allows the user to remove all the cookies saved for the Web application.

The *ErrorCallback* is launched with these error types:

- UnknownError - If any error occurs while deleting the cookies.

**Warning:** http://tizen.org/privilege/websetting(public level privilege) **MUST NOT** be declared to use this API since 2.4.

Parameters:

- successCallback *[optional]* *[nullable]*: To be invoked if the requested delete operation succeeds.
- errorCallback *[optional]* *[nullable]*: To be invoked if the requested delete operation fails.

Exceptions:

- WebAPIException
  - with error type TypeMismatchError, if any input parameter is not compatible with the expected type for that parameter.

Code example:

```
function successCallback() {
    console.log("The cookies saved for your application have just been removed.");
}

tizen.websetting.removeAllCookies(successCallback);
```

## 2. Full WebIDL

```
module WebSetting {

  [NoInterfaceObject] interface WebSettingObject {
    readonly attribute WebSettingManager websetting;
  };
    Tizen implements WebSettingObject;

  [NoInterfaceObject] interface WebSettingManager {

   void setUserAgentString(DOMString userAgent,
              optional SuccessCallback? successCallback,
              optional ErrorCallback? errorCallback) raises (WebAPIException);

   void removeAllCookies(optional SuccessCallback? successCallback,
              optional ErrorCallback? errorCallback) raises (WebAPIException);

   };
};
```

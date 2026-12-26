---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/pms-api.html
indirilme: 2026-12-26
---

# Pms(Prometheus monitoring system) API

> To use Samsung Product API,
>
> ```
> <script type="text/javascript" src="$WEBAPIS/webapis/webapis.js"></script>
> ```
>
> Should be loaded in index.html

This module defines the Web App Memory APIs provided by the PMS(Prometheus monitoring system) API.
These APIs allow web applications to query their real-time memory usage, memory limit,
and remaining memory budget, and to register a callback that fires when the memory
usage exceeds the allowed limit.

**Since** : 10.0

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

## Summary of Interfaces and Methods

| Interface | Method |
| --- | --- |
| [PmsManagerObject](#PmsManagerObject) |  |
| [PmsManager](#PmsManager) | DOMString [getVersion](#PmsManager-getVersion)();<br>long [getWebAppMemoryUsage](#PmsManager-getWebAppMemoryUsage)();<br>long [getWebAppMemoryLimit](#PmsManager-getWebAppMemoryLimit)();<br>void [setMemoryUsageCallback](#PmsManager-setMemoryUsageCallback)([MemoryUsageCallback](#MemoryUsageCallback) callback);<br>void [unsetMemoryUsageCallback](#PmsManager-unsetMemoryUsageCallback)(); |
| [MemoryUsageCallback](#MemoryUsageCallback) | void [onmemoryexceeded](#MemoryUsageCallback-onmemoryexceeded)([MemoryInfo](#MemoryInfo) memInfo); |

## 1. Type Definitions

### 1.1 MemoryInfo

Contains memory information passed to the MemoryUsageCallback.

```
dictionary MemoryInfo {
  DOMString procName;
  long usedPss;
  long allowedPss;
};
```

The following values are supported

- **procName** : Process name of webapp
- **usedPss** : used memory by webapp
- **allowedPss** : allowed memory for a webapp

## 2. Interfaces

### 2.1 PmsManagerObject

Defines a WebApi object instance of the Tizen Samsung Product API.
The webapis.pms object enables access to PMS Web App Memory API functionality.

```
[NoInterfaceObject] interface PmsManagerObject {
  readonly attribute PmsManager pms;
};
```
```
WebApi implements PmsManagerObject;
```

**Since** : 10.0

### Attributes

- readonly [PmsManager](#PmsManager) **pms**
  PMS API namespace
  **Since** : 10.0

### 2.2 PmsManager

Provides methods for PMS Web App Memory functionalities.
These APIs query the stability-daemon's in-memory process monitoring data
for registered web applications.

```
[NoInterfaceObject] interface PmsManager {
  DOMString getVersion();
  long getWebAppMemoryUsage();
  long getWebAppMemoryLimit();
  void setMemoryUsageCallback(MemoryUsageCallback callback);
  void unsetMemoryUsageCallback();
};
```

**Since** : 10.0

### Methods

#### ***getVersion***

Retrieves the version of the PMS API.

```
DOMString getVersion();
```

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Return Value** :

- **DOMString** : Version string of the PMS API

**Since** : 10.0

**Code Example** :

```
try {
  var ver = webapis.pms.getVersion();
  console.log("PMS API version: " + ver);
} catch (e) {
  console.log(" Error: " + e.message);
}
```

#### ***getWebAppMemoryUsage***

Retrieves the current total memory usage of the calling web application.
The total memory is computed as PSS + Swap + GEM + GPU, all in KB.

```
long getWebAppMemoryUsage();
```

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Return Value** :

- **long** : Memory usage in KB

**Exceptions** :

- WebAPIException
  - with error type InvalidValuesError, if the process name does not exist.
  - with error type SecurityError, if the application does not have the privilege to call this method.

**Code Example** :

```
try {
  var usage = webapis.pms.getWebAppMemoryUsage();
  console.log(" memory usage = " + usage + " KB");
} catch (e) {
  console.log(" Error: " + e.message);
}
```

#### ***getWebAppMemoryLimit***

Retrieves the memory limit of the calling web application.
The limit is the maximum allowed memory (allowedPss) for the web app, in KB.

```
long getWebAppMemoryLimit();
```

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Return Value** :

- **long** : Memory limit in KB

**Exceptions** :

- WebAPIException
  - with error type InvalidValuesError, if the process name does not exist.
  - with error type SecurityError, if the application does not have the privilege to call this method.

**Code Example** :

```
try {
  var limit = webapis.pms.getWebAppMemoryLimit();
  console.log(" memory limit = " + limit + " KB");
} catch (e) {
  console.log(" Error: " + e.message);
}
```

#### ***setMemoryUsageCallback***

Registers a callback that fires when the calling web app's memory
usage exceeds its allowedPss limit.

```
void setMemoryUsageCallback(MemoryUsageCallback callback);
```

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Parameters** :

- **callback** : - Function called when memory exceeds the allowed limit.
  Receives a MemoryInfo object with procName, usedPss,
  and allowedPss fields.

**Exceptions** :

- WebAPIException
  - with error type SecurityError, if the application does not have the privilege to call this method.
  - with error type InvalidStateError, if a callback is already registered.

**Since** : 10.0

**Code Example** :

```
try {
  webapis.pms.setMemoryUsageCallback(function(memInfo) {
    console.log("Memory exceeded: " + memInfo.usedPss + " KB (limit: " + memInfo.allowedPss + " KB)");
  });
} catch (e) {
  console.log(" Error: " + e.message);
}
```

#### ***unsetMemoryUsageCallback***

Unregisters the memory usage callback previously set by
setMemoryUsageCallback.

```
void unsetMemoryUsageCallback();
```

**Product** : TV, B2B

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Exceptions** :

- WebAPIException
  - with error type SecurityError, if the application does not have the privilege to call this method.

**Since** : 10.0

**Code Example** :

```
try {
  webapis.pms.unsetMemoryUsageCallback();
} catch (e) {
  console.log(" Error: " + e.message);
}
```

### 2.3 MemoryUsageCallback

Callback interface for memory usage limit notifications.

```
[Callback, NoInterfaceObject] interface MemoryUsageCallback {
  void onmemoryexceeded(MemoryInfo memInfo);
};
```

**Since** : 10.0

### Methods

#### ***onmemoryexceeded***

Called when the web app's memory usage exceeds its
allowedPss limit.

```
void onmemoryexceeded(MemoryInfo memInfo);
```

**Privilege Level** : Public

**Privilege** : http://tizen.org/privilege/system

**Parameters** :

- **memInfo** : - MemoryInfo object containing procName, usedPss,
  and allowedPss

**Since** : 10.0

## 3. Full WebIDL

```
module Pms {
  dictionary MemoryInfo {
    DOMString procName;
    long usedPss;
    long allowedPss;
  };

  [NoInterfaceObject] interface PmsManagerObject {
    readonly attribute PmsManager pms;
  };

  WebApi implements PmsManagerObject;

  [NoInterfaceObject] interface PmsManager {
    DOMString getVersion();
    long getWebAppMemoryUsage();
    long getWebAppMemoryLimit();
    void setMemoryUsageCallback(MemoryUsageCallback callback);
    void unsetMemoryUsageCallback();
  };

  [Callback, NoInterfaceObject] interface MemoryUsageCallback {
    void onmemoryexceeded(MemoryInfo memInfo);
  };

};
```

---
kaynak: https://developer.samsung.com/smarttv/develop/faq/networking-and-connectivity.html
indirilme: 2026-12-26
---

# Networking and Connectivity Q&A

The following questions are related to implementing networking and connectivity features.

FAQ Search Form

Search

Q1. How do I monitor the network connection status?

Most Web applications use a network connection to, for example, play media and download files. Because the network connection can disconnect and reconnect unexpectedly, checking the network status regularly is very important for application stability. For information on how to monitor network status changes, see [Checking Network Status](../5-uygulama-gelistirme/checking-network-status.md).

TV

HTV

#network connection status

Q2. How do I enable my application to send requests to external servers?

To enable sending requests to external servers, you must add the following lines to your "config.xml" file:

1. To permit the application to access the Internet, include the following privilege:

```
<tizen:privilege name="http://tizen.org/privilege/internet"/>
```

2. To grant permission to access the external server, define the server URL using the `access` element:

```
<access origin="<SERVER_URL>" subdomains="true"></access>
```

TV

HTV

#config xml

#external server

Q3. Can I send a custom user agent header with my HTTP requests?

Yes. You can define the `navigator.userAgent` string directly.

TV

HTV

#user agent string

#http header

Q4. Are the Notifications and Push APIs supported?

Since 2017 models, the [Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API) is supported on Samsung TVs.

Since 2018 models, the Web standard [Push API](https://www.w3.org/TR/push-api/) is also supported.

TV

HTV

#notification

#push api

Q5. Is XMPP messaging supported?

No. Samsung Smart TVs do not support XMPP messaging.

TV

HTV

#xmpp messaging

Q6. Can I determine whether the TV is using a Wi-Fi or wired Internet connection?

No. Retrieving details about the active Internet connection interface on the TV is not supported.

TV

HTV

#wi-fi

#internet connection

Q7. When the TV is switched on and my application resumes, streaming media playback does not resume properly. How do I fix this?

When the TV is switched on after being switched off, the network connection does not resume immediately. You can experience network errors, or the application plays the content still in the buffer and stops. To avoid these scenarios, when the application is resumed, make sure you [check that the network connection is available](../5-uygulama-gelistirme/checking-network-status.md) before resuming media playback.

TV

HTV

#media playback

#resume

#streaming

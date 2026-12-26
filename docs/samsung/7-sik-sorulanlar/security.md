---
kaynak: https://developer.samsung.com/smarttv/develop/faq/security.html
indirilme: 2026-12-26
---

# Security Q&A

The following questions are related to implementing security protocols in TV applications.

FAQ Search Form

Search

Q1. Do Samsung Smart TVs support TLS and SSL?

To transmit encrypted information between Web browsers and Web servers, Samsung Smart TVs support TLS (Transport Layer Security) versions 1.0, 1.1, and 1.2.

A TV firmware upgrade can be required to patch the [POODLE attack](http://en.wikipedia.org/wiki/POODLE) vulnerability. Consequently, SSL (Secure Sockets Layer) is no longer supported.

TV

HTV

#tls

#ssl

Q2. Is the Web Cryptography API supported?

Since 2017 models, the [Web Cryptography API](https://www.w3.org/TR/WebCryptoAPI/) is supported on Samsung Smart TVs.

TV

HTV

#web cryptography api

Q3. When sending a CORS request, the "Origin" header causes a "Refused to set unsafe header" error. How do I resolve it?

The Cross-Origin Resource Sharing (CORS) "Origin" request header is not supported on Samsung Smart TVs.

TV

HTV

#cors

#header error

Q4. Are Server Name Indication (SNI) TLS certificates supported?

SNI certificates for TLS are supported on Samsung Smart TVs since 2017 models.

TV

HTV

#server name indication

Q5. Can I handle JSON feeds through HTTPS on Samsung Smart TVs?

Yes. Smart TVs support handling JSON feeds through HTTPS.

TV

HTV

#json

#https

Q6. When testing my application, I get the "Unrecognized Content-Security-Policy directive 'child-src'." error. How do I fix it?

Make sure the TV Web engine supports the `child-src` directive, which was introduced in the [Content Security Policy Level 2 (CSP2)](https://www.w3.org/TR/CSP2/) specification. CSP2 is supported on Samsung TVs since 2017 models.

TV

HTV

#content security policy

#child src error

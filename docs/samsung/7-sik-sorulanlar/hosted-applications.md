---
kaynak: https://developer.samsung.com/smarttv/develop/faq/hosted-applications.html
indirilme: 2026-12-26
---

# Hosted Applications Q&A

The following questions are related to creating hosted applications.

FAQ Search Form

Search

Q1. Can I create a hosted or cloud-based application?

In a hosted or cloud-based application, the application code is downloaded from your Web server at runtime, or the application simply loads a Web page at a specific URL.

**Basically, hosted application is not allowed to submit due to security policy.**

It can be acceptable for some special cases only.

You need to contact your Content Manager in advance.

TV

HTV

#hosted application

#cloud-based application

Q2. Can I use Tizen APIs in my hosted application?

No. For security reasons, Tizen APIs are not supported in hosted applications.

TV

HTV

#tizen api

#hosted application

Q3. Can I convert my Web application to a hosted application?

Yes, but you must be a member of a partner group to create hosted applications.

Simply convert your Web application to a hosted application, and submit an application update. You can also convert a hosted application to a Web application in the same way.

TV

HTV

#convert

#hosted application

Q4. Can I load external scripts in my application?

To load external scripts in your application, you must obtain permission from your Samsung Apps TV Seller Office Content Manager.

Make sure you grant permission to access the external server in the application "config.xml" file, using the `access` element:

```
<access origin="<SERVER_URL>" subdomains="true"></access>
```

If your application needs to download content from multiple domains, in the "config.xml" file, define them in the `tizen:allow-origin` element.

TV

HTV

#loading external script

Q5. Can I load external CSS files in my application?

Yes. Make sure you grant permission to access the external server in the application "config.xml" file, using the `access` element:

```
<access origin="<SERVER_URL>" subdomains="true"></access>
```

TV

HTV

#loading external css

Q6. When submitting my hosted application, I get the "'CSP(content-security-policy) format in config.xml is not allowed." error. How do I resolve it?

Make sure your Content Security Policy header does not use the `unsafe-inline` or `unsafe-eval` policies. For security reasons, they must not be used.

TV

HTV

#content security policy

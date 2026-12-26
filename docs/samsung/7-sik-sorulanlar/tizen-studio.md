---
kaynak: https://developer.samsung.com/smarttv/develop/faq/tizen-studio.html
indirilme: 2026-12-26
---

# Tizen Studio Q&A

The following questions are related to developing applications with the Tizen Studio.

FAQ Search Form

Search

Q1. I cannot test my application on my TV through the Tizen Studio. How do I fix this?

If you are unable to test your application on your TV through the Tizen Studio, try the following actions:

- In the Tizen Studio Package Manager, make sure the [Samsung TV Extension is installed](../1-kurulum/installing-tv-sdk.md).
- [Create a new certificate profile](../1-kurulum/creating-certificates.md), making sure you select the distributor certificate privilege level you need, then build the project with the new certificate profile.
- Make sure installing your application on the device is allowed. In the Tizen Studio Device Manager, right-click on a folder of the connected device filesystem and select "Permit to install applications" in the context menu.
- Export and reimport the project to the Tizen Studio:
  1. In the Tizen Studio, build your project as a signed ".wgt" package.
  2. Import the ".wgt" package as a new Tizen project:
     1. Since importing a project does not allow you to change the project name, rename the original project.
     2. In the Tizen Studio menu, select "File > Import > Tizen > Tizen project".
     3. Select "Select archive file" and navigate to the ".wgt" package.
     4. Select the target TV platform, and click "Finish".
- [Launch the application on the TV](../2-sdk-kullanimi/tv-device.md) from the new project.

TV

HTV

#testing

#tizen studio

Q2. What is a certificate profile and how do I create one?

All applications must be signed with valid certificates before they can be installed or run. The signature verifies the source of the application and makes sure it has not been tampered with since its publication. A certificate profile is a combination of the certificates used for signing, and it can be [created using the Certificate Manager](../1-kurulum/creating-certificates.md).

TV

HTV

#create certificate profile

Q3. Where do I download the Samsung TV SDK?

To work with the Samsung TV SDK, [download](https://developer.samsung.com/SmartTV/develop/tools.html) and [install](../1-kurulum/installing-tv-sdk.md) the Tizen Studio, Samsung TV Extension, and Samsung Certificate Extension.

TV

HTV

#samsung tv sdk

Q4. How do I create my first Samsung Smart TV application?

It is easy to create an application for a Samsung TV. For an overview of the TV Web application features and development process, from creating a project to publishing it on Samsung Apps TV, see [Quick-start Guide](../1-kurulum/quick-start-guide.md).

TV

HTV

#quick start guide

#application creation

Q5. When I launch my application on the TV through the Tizen Studio, I get a "Platform not supported" warning. How do I avoid it?

To avoid the warning, you can import the application package as a new project in the Tizen Studio:

1. In the Tizen Studio menu, select "File > Import > Tizen > Tizen project".
2. Select "Select archive file" and navigate to the ".wgt" package.
3. Select your TV's platform version, and click "Finish".

**Note**: Since Tizen Studio 1.1.1, the Tizen Studio supports creating Tizen 3.0 and higher TV applications only. However, the "Platform not supported" warning does not affect application functionality when testing on TVs running older Tizen versions.

TV

HTV

#warning

#tizen studio

#unsupported platform

Q6. I encountered an issue while using Tizen Studio. Where can I find troubleshooting information?

Make sure you are using the latest Tizen Studio version. For the Tizen Studio release notes and a list of known issues, see [Tizen Studio Release Notes](https://developer.tizen.org/development/tizen-studio/download/release-notes) on the Tizen Developers Web site.

TV

HTV

#known issue

#troubleshooting

Q7. How do I renew an author certificate?

To sign application packages with your author certificate, the certificate must be valid.

To renew an existing author certificate, in the Tizen Studio Certificate Manager, [create a new certificate profile](../1-kurulum/creating-certificates.md) with it. In the "Author Certificate" step, select the "Select an existing author certificate" option, and enter your existing author certificate and password.

TV

HTV

#author certificate

#renew certificate

Q8. How do I import an existing author certificate?

To import an existing author certificate to the Tizen Studio Certificate Manager, [create a new certificate profile](../1-kurulum/creating-certificates.md). In the "Author Certificate" step, select the "Select an existing author certificate" option, and enter your existing author certificate and password.

TV

HTV

#certificate manager

#import certificate

Q9. What command line tools are available for the Tizen Studio?

If you prefer a command line interface to the graphical Tizen Studio window, you can use the Tizen Studio [Command Line Interface (CLI)](../2-sdk-kullanimi/command-line-interface.md) tool throughout the development process.

When testing your application, you can also use various SDB shell commands.

TV

HTV

#command line tool

#tizen studio

Q10. Why does the application packaging process hang on JavaScript validation?

When you package an application with the Tizen Studio, all JavaScript code files in the "js" directory are validated. If the JavaScript code has been minified, it can cause significant delays in the validation process. However, JavaScript libraries in the "lib" directory are not validated. To avoid JavaScript validation delays, you can place the minified JavaScript code files in the "lib" directory.

TV

HTV

#javascript validation

#application packaging

Q11. Why am I unable to build the ".wgt" application package?

Check that your environment variables are configured for Tizen Studio use. On your computer, make sure the "<TIZEN_STUDIO>\tools\ide\bin" directory is defined in the `PATH` environment variable.

TV

HTV

#wgt file

#application package

Q12. Can I use CSS preprocessors in the Tizen Studio?

Yes, you can use CSS preprocessors, such as Sass and Less, as Eclipse plugins within the Tizen Studio. However, Samsung does not provide support for third-party tools.

TV

HTV

#css preprocessor

#eclipse plugin

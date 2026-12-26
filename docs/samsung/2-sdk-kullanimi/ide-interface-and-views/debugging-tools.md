---
kaynak: https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/ide-interface-and-views/debugging-tools.html
indirilme: 2026-12-26
---

# Debugging Tools

This topic describes the debugging tools provided by the Tizen Studio.

Tizen Studio, the Samsung TV SDK IDE, provides tools to help you debug and test your applications on the [emulator](../tv-emulator.md) and [target device](../tv-device.md).

## JavaScript Log Console

The "JavaScript Log Console" view is a tool that helps you to debug the application through log analysis. You can use the tool with the JavaScript [Console interface](https://developer.mozilla.org/en-US/docs/Web/API/Console) when developing Web applications. The "JavaScript Log Console" view is active only in the "Debug" launch mode.

You can use JavaScript console methods to show log information for your application in the "JavaScript Log Console" view.

| **Method** | **Example** |
| --- | --- |
| `console.log` | `console.log("console.log");` |
| `console.info` | `console.info("console.info");` |
| `console.warn` | `console.warn("console.warn");` |
| `console.error` | `console.error("console.error");` |
| `console.debug` | `console.debug("console.debug");` |

Table 1. Supported JavaScript log methods

![Figure 1. JavaScript log method colors](../../gorseller/2d56ac-05_web_editor_js_log_w.png)

## Code Beautifier and Minifier

The Code Beautifier is a tool that can help you understand code and make it easier to read.

The Code Minifier is a smart compression tool. Minification is the process of compressing code from the original size to the smallest size without affecting its operation.

For more information, see [Cleaning Up Your Code](https://developer.tizen.org/development/tizen-studio/web-tools/writing-and-editing-code/code-cleaning).

## Privilege Checker

The Privilege Checker tool allows you identify potential privilege violation problems in the application code. This check is performed automatically, and you can easily verify the source code in your project.

For more information, see [Verifying Privilege Usage](https://developer.tizen.org/development/tizen-studio/web-tools/writing-and-editing-code/privilege-checker).

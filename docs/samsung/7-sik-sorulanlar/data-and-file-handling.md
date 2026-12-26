---
kaynak: https://developer.samsung.com/smarttv/develop/faq/data-and-file-handling.html
indirilme: 2026-12-26
---

# Data and File Handling Q&A

The following questions are related to handling data and files on the TV.

FAQ Search Form

Search

Q1. How can I read files from external USB storage and view them in my application?

You can use the [FileSystem API](../5-uygulama-gelistirme/filesystem-api.md) to access external USB storage. For more information, see [Handling USB Storages](../5-uygulama-gelistirme/handling-usb-storages.md) and [Managing File Operations](../5-uygulama-gelistirme/managing-file-operations.md).

TV

HTV

#usb

Q2. Does application data persist when the TV is switched off, or when the application is updated or deleted?

Application data is retained when the TV is switched off or the application is updated. All application data is deleted when the application is uninstalled.

TV

HTV

#application data

Q3. Is local Web storage data deleted when the application is updated?

When an installed application is updated, the local Web storage on the device is unaffected. The local Web storage data is only deleted when the application is uninstalled.

**Note**: When updating an application test build through the Tizen Studio, the previous build is uninstalled before installing the new build. Consequently, the local Web storage data is deleted.

TV

HTV

#web storage

Q4. Can the Web application cache be managed manually?

No. The application cache is automatically managed by the platform.

TV

HTV

#application cache

Q5. Can I delete login credentials without uninstalling the application?

Yes. By storing user login data in local Web storage, you can manage it in the same way as other Web storage data, including deleting it.

TV

HTV

#user login data

Q6. Can I prevent the File Browser from being notified when an external USB storage is connected?

No. For security reasons, this behavior cannot be modified. If you want to implement additional behavior when a USB storage is connected, use the [Filesystem API](../5-uygulama-gelistirme/filesystem-api.md). For more information, see [Handling USB Storages](../5-uygulama-gelistirme/handling-usb-storages.md).

TV

HTV

#file browser

#usb

Q7. Why am I unable to save files to the TV?

Make sure you have declared the "filesystem.write" privilege in your "config.xml" file. It is required for writing data to storage.

TV

HTV

#save files

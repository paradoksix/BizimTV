---
kaynak: https://developer.samsung.com/smarttv/develop/guides/data-handling/handling-usb-storages.html
indirilme: 2026-12-26
---

# Handling USB Storages

This topic describes how to handle file storages in the Samsung TV file system.

---

### Related Info

- [Filesystem API](filesystem-api.md)

---

### Samples

- [USBStorage](https://github.com/SamsungDForum/USBStorage)

---

You can retrieve information about file storages, including listing available storages and receiving storage change notifications, using the [Filesystem API](filesystem-api.md).

For information on how to access and manage the files in the storages, see [Managing File Operations](managing-file-operations.md).

## Prerequisites

To use the [Filesystem API](filesystem-api.md), the application has to request permission by adding the following privileges to the "config.xml" file:

```
<tizen:privilege name='http://tizen.org/privilege/filesystem.read'></tizen:privilege>
<tizen:privilege name='http://tizen.org/privilege/filesystem.write'></tizen:privilege>
```

## Managing File Storages

To manage file storages:

- To list the available storages, use the listStorages()method:

  ```
  tizen.filesystem.listStorages(function(result) {
    console.log(JSON.stringify(result));
  }, function() {
    console.log(JSON.stringify(error));
  });
  ```

  Removable storages have the prefix "removable_". For example, if 2 USB storages are mounted:

  ```
  [
    {...},
    {
      "label": "removable_sda1",
      "type": "EXTERNAL",
      "state": "MOUNTED"
    }, {
      "label": "removable_sdb1",
      "type": "EXTERNAL",
      "state": "MOUNTED"
    },
    {...}
  ]
  ```

  You can simulate adding and removing USB storages in the emulator.
- To access the files and directories in the storage, retrieve the file handle using the resolve() method with the storage label as a parameter:

  ```
  var removable_sda1_obj;

  tizen.filesystem.resolve(
    'removable_sda1',
    function(obj) {
      removable_sda1_obj = obj;
    },
    function(error) {
      console.log(JSON.stringify(error));
    },
    'rw'
  );
  ```

## Monitoring Storage State Changes

To receive notifications on storage state changes, for example, additions and removals, register an event handler with the `addStorageStateChangeListener()` method within the `onload` attribute:

```
  tizen.filesystem.addStorageStateChangeListener(function(result) {
    console.log(JSON.stringify(result));
  }, function(error) {
    console.log(JSON.stringify(error));
  });
```

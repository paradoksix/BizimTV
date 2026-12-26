---
kaynak: https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/filesystem-api.html
indirilme: 2026-12-26
---

# Filesystem API

The Filesystem API provides access to a device's filesystem.

The filesystem is represented as an abstract collection of disjointed filesystem virtual root locations, each corresponding to a specific location in the device filesystem. The filesystem API exposes the hierarchies below these root locations as autonomous virtual filesystems.

Each virtual root has a string name. Each file or directory within the virtual filesystem is addressed using a fully-qualified path of the form: *<root name>/<path>* where *<rootname>* is the name of the virtual root and *<path>* is the path to the file or directory relative to that root.

The following virtual roots must be supported:

- images - the location for images
- videos - the location for videos
- music - the location for sounds
- documents - the location for documents
- downloads - the location for downloaded items
- camera - the location for the pictures and videos taken by a device (supported since Tizen 2.3)
- wgt-package - the location for widget package which is read-only
- wgt-private - the location for a widget's private storage
- wgt-private-tmp - the location for a widget's private volatile storage
- removable_... - the location for external storages. The "..." suffix is a unique identifier of an external storage. To obtain list of available external storages use [listStorages](#FileSystemManager::listStorages).

The file URI path is also supported. To access paths out of virtual root, for example "file:///tmp" can be used as location parameter.

The implementation must support the use of the following characters in file names:

- Letters (a-z, A-Z)
- Digits (0-9)
- Blank space
- Underscore ("_")
- Hyphen ("-")
- Period (".")

The implementation may support additional characters in file names, depending on platform support.

The implementation may forbid the use of additional characters in file names, depending on the platform. The use of the path (component) separator "/" and null character "x00" should not be allowed in file names.

Some other file name and path characteristics are platform-dependent, for example, maximum path length, file name length, case sensitivity, additional character support, etc. Therefore, it is recommended to avoid any dependency on aspects that cannot be supported across multiple platforms.

The encoding used for the file path should be UTF-16 (default for ECMAScript String).

****Remark:**** In order to access files, a proper privilege has to be defined additionally:

- for accessing only internal storage using this API, a privilege <http://tizen.org/privilege/mediastorage> must be provided,
- for accessing only external storage using this API, a privilege <http://tizen.org/privilege/externalstorage> must be provided,
- for accessing internal and external storage using this API, privileges (<http://tizen.org/privilege/mediastorage> and <http://tizen.org/privilege/externalstorage>) must be provided.

****Remark:**** Methods, which names end with NonBlocking are asynchronous and are executed in background in the order in which they were called. Corresponding methods without NonBlocking at the end are synchronous and will block further instructions execution, until they are finished.

For more information on the Filesystem features, see [File System Guide](https://developer.tizen.org/development/guides/web-application/data-storage-and-management/file-system).

**Since:** 1.0

## Summary of Interfaces and Methods

| Interface | Method |
| --- | --- |
| [FileSystemManagerObject](#FileSystemManagerObject) |  |
| [FileSystemManager](#FileSystemManager) | [FileHandle](#FileHandle) [openFile](#FileSystemManager::openFile) ([Path](#Path) path, [FileMode](#FileMode) openMode, optional boolean makeParents)<br>void [createDirectory](#FileSystemManager::createDirectory) ([Path](#Path) path, optional boolean makeParents, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [deleteFile](#FileSystemManager::deleteFile) ([Path](#Path) path, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [deleteDirectory](#FileSystemManager::deleteDirectory) ([Path](#Path) path, optional boolean recursive, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [copyFile](#FileSystemManager::copyFile) ([Path](#Path) sourcePath, [Path](#Path) destinationPath, optional boolean overwrite, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [copyDirectory](#FileSystemManager::copyDirectory) ([Path](#Path) sourcePath, [Path](#Path) destinationPath, optional boolean overwrite, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [moveFile](#FileSystemManager::moveFile) ([Path](#Path) sourcePath, [Path](#Path) destinationPath, optional boolean overwrite, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [moveDirectory](#FileSystemManager::moveDirectory) ([Path](#Path) sourcePath, [Path](#Path) destinationPath, optional boolean overwrite, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [rename](#FileSystemManager::rename) ([Path](#Path) path, DOMString newName, optional [PathSuccessCallback](#PathSuccessCallback)? successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback)<br>void [listDirectory](#FileSystemManager::listDirectory) ([Path](#Path) path, [ListDirectorySuccessCallback](#ListDirectorySuccessCallback) successCallback, optional [ErrorCallback](tizen-api.md)? errorCallback, optional [FileFilter](#FileFilter)? filter)<br>DOMString [toURI](#FileSystemManager::toURI) ([Path](#Path) path)<br>boolean [isFile](#FileSystemManager::isFile) ([Path](#Path) path)<br>boolean [isDirectory](#FileSystemManager::isDirectory) ([Path](#Path) path)<br>boolean [pathExists](#FileSystemManager::pathExists) ([Path](#Path) path)<br>DOMString [getDirName](#FileSystemManager::getDirName) (DOMString path)<br>void [getStorage](#FileSystemManager::getStorage) (DOMString label, [FileSystemStorageSuccessCallback](#FileSystemStorageSuccessCallback) onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>void [listStorages](#FileSystemManager::listStorages) ([FileSystemStorageArraySuccessCallback](#FileSystemStorageArraySuccessCallback) onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>long [addStorageStateChangeListener](#FileSystemManager::addStorageStateChangeListener) ([FileSystemStorageSuccessCallback](#FileSystemStorageSuccessCallback) onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>void [removeStorageStateChangeListener](#FileSystemManager::removeStorageStateChangeListener) (long watchId) |
| [FileSystemStorage](#FileSystemStorage) |  |
| [FileHandle](#FileHandle) | long long [seek](#FileHandle::seek) (long long offset, optional [BaseSeekPosition](#BaseSeekPosition) whence)<br>void [seekNonBlocking](#FileHandle::seekNonBlocking) (long long offset, optional [SeekSuccessCallback](#SeekSuccessCallback)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror, optional [BaseSeekPosition](#BaseSeekPosition) whence)<br>DOMString [readString](#FileHandle::readString) (optional long long? count, optional DOMString inputEncoding)<br>void [readStringNonBlocking](#FileHandle::readStringNonBlocking) (optional [ReadStringSuccessCallback](#ReadStringSuccessCallback)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror, optional long long count, optional DOMString inputEncoding)<br>long long [writeString](#FileHandle::writeString) (DOMString inputString, optional DOMString outputEncoding)<br>void [writeStringNonBlocking](#FileHandle::writeStringNonBlocking) (DOMString inputString, optional [WriteStringSuccessCallback](#WriteStringSuccessCallback)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror, optional DOMString outputEncoding)<br>[Blob](#Blob) [readBlob](#FileHandle::readBlob) (optional long long size)<br>void [readBlobNonBlocking](#FileHandle::readBlobNonBlocking) (optional [ReadBlobSuccessCallback](#ReadBlobSuccessCallback)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror, optional long long? size)<br>void [writeBlob](#FileHandle::writeBlob) ([Blob](#Blob) blob)<br>void [writeBlobNonBlocking](#FileHandle::writeBlobNonBlocking) ([Blob](#Blob) blob, optional [SuccessCallback](tizen-api.md)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>[Uint8Array](https://www.ecma-international.org/ecma-262/6.0/#sec-uint8array) [readData](#FileHandle::readData) (optional long long size)<br>void [readDataNonBlocking](#FileHandle::readDataNonBlocking) (optional [ReadDataSuccessCallback](#ReadDataSuccessCallback)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror, optional long long? size)<br>void [writeData](#FileHandle::writeData) ([Uint8Array](https://www.ecma-international.org/ecma-262/6.0/#sec-uint8array) data)<br>void [writeDataNonBlocking](#FileHandle::writeDataNonBlocking) ([Uint8Array](https://www.ecma-international.org/ecma-262/6.0/#sec-uint8array) data, optional [SuccessCallback](tizen-api.md)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>void [flush](#FileHandle::flush) ()<br>void [flushNonBlocking](#FileHandle::flushNonBlocking) (optional [SuccessCallback](tizen-api.md)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>void [sync](#FileHandle::sync) ()<br>void [syncNonBlocking](#FileHandle::syncNonBlocking) (optional [SuccessCallback](tizen-api.md)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror)<br>void [close](#FileHandle::close) ()<br>void [closeNonBlocking](#FileHandle::closeNonBlocking) (optional [SuccessCallback](tizen-api.md)? onsuccess, optional [ErrorCallback](tizen-api.md)? onerror) |
| [FileFilter](#FileFilter) |  |
| [FileSystemStorageArraySuccessCallback](#FileSystemStorageArraySuccessCallback) | void [onsuccess](#FileSystemStorageArraySuccessCallback::onsuccess) ([FileSystemStorage](#FileSystemStorage)[] storages) |
| [FileSystemStorageSuccessCallback](#FileSystemStorageSuccessCallback) | void [onsuccess](#FileSystemStorageSuccessCallback::onsuccess) ([FileSystemStorage](#FileSystemStorage) storage) |
| [PathSuccessCallback](#PathSuccessCallback) | void [onsuccess](#PathSuccessCallback::onsuccess) ([Path](#Path) path) |
| [SeekSuccessCallback](#SeekSuccessCallback) | void [onsuccess](#SeekSuccessCallback::onsuccess) (long long position) |
| [ReadStringSuccessCallback](#ReadStringSuccessCallback) | void [onsuccess](#ReadStringSuccessCallback::onsuccess) (DOMString string) |
| [WriteStringSuccessCallback](#WriteStringSuccessCallback) | void [onsuccess](#WriteStringSuccessCallback::onsuccess) (long long bytesCount) |
| [ReadBlobSuccessCallback](#ReadBlobSuccessCallback) | void [onsuccess](#ReadBlobSuccessCallback::onsuccess) ([Blob](#Blob) blob) |
| [ReadDataSuccessCallback](#ReadDataSuccessCallback) | void [onsuccess](#ReadDataSuccessCallback::onsuccess) ([Uint8Array](https://www.ecma-international.org/ecma-262/6.0/#sec-uint8array) data) |
| [ListDirectorySuccessCallback](#ListDirectorySuccessCallback) | void [onsuccess](#ListDirectorySuccessCallback::onsuccess) (DOMString[] names, [Path](#Path) path) |

## 1. Type Definitions

### 1.1. Path

String, which points to file or directory.

```
typedef DOMString Path;
```

**Since:** 5.0

In methods available since Tizen 5.0, checking or accessing files or directories may be granted only through a valid path.

Paths may contain one of the supported virtual roots. The valid path pattern is explained on the top of the page.

### 1.2. FileMode

Specifies the file mode when it is opened.

```
enum FileMode { "a", "r", "rw", "rwo", "w" };
```

**Since:** 1.0

The file modes defined by this enumerator are:

- a - append access.
- r - read-only access.
- rw - read and write access.
- rwo - read and write access. Original file content are deleted.
- w - write access.

**Remark:** *rwo* mode is supported since Tizen 5.0. It will not be recognized by deprecated functions.

### 1.3. FileSystemStorageType

Specifies the type of storage.

```
enum FileSystemStorageType { "INTERNAL", "EXTERNAL" };
```

**Since:** 1.0

- INTERNAL - Internal storage is a storage that cannot be removed, such as a flash memory.
- EXTERNAL - External storage is removable storage, such as a USB drive or a memory card.

### 1.4. FileSystemStorageState

Specifies the state of the storage.

```
enum FileSystemStorageState { "MOUNTED", "REMOVED", "UNMOUNTABLE" };
```

**Since:** 1.0

- MOUNTED - The device is mounted and can be browsed.
- REMOVED - The device has been removed. This states applies only to external drives.
- UNMOUNTABLE - The device cannot be mounted due to an error.

### 1.5. Blob

This is a Blob object defined in [W3C File API](https://www.w3.org/TR/FileAPI/). See: [The Blob Interface](https://www.w3.org/TR/FileAPI/#blob-section).

```
typedef Blob Blob;
```

**Since:** 5.0

### 1.6. BaseSeekPosition

Specifies starting point for seek operation.

```
enum BaseSeekPosition { "BEGIN", "CURRENT", "END" };
```

**Since:** 5.0

- BEGIN - Beginning of the file.
- CURRENT - Current position of file indicator.
- END - End of the file.

## 2. Interfaces

### 2.1. FileSystemManagerObject

The FileSystemManagerObject interface defines what is instantiated by the Tizen object.

```
[NoInterfaceObject] interface FileSystemManagerObject {
    readonly attribute FileSystemManager filesystem;
};
```
```
Tizen implements FileSystemManagerObject;
```

**Since:** 1.0

There is a *tizen.filesystem* object that allows accessing the functionality of the Filesystem API.

#### Attributes

- readonly  FileSystemManager filesystem

  Object representing a filesystem.

  **Since:** 1.0

### 2.2. FileSystemManager

The FileSystemManager interface provides access to the Filesystem API.

```
[NoInterfaceObject] interface FileSystemManager {
    readonly attribute long maxNameLength;
    readonly attribute long maxPathLength;
    FileHandle openFile(Path path, FileMode openMode, optional boolean makeParents) raises(WebAPIException);
    void createDirectory(Path path, optional boolean makeParents, optional PathSuccessCallback? successCallback,
                         optional ErrorCallback? errorCallback) raises(WebAPIException);
    void deleteFile(Path path, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback)
                    raises(WebAPIException);
    void deleteDirectory(Path path, optional boolean recursive, optional PathSuccessCallback? successCallback,
                         optional ErrorCallback? errorCallback) raises(WebAPIException);
    void copyFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
                  optional ErrorCallback? errorCallback) raises(WebAPIException);
    void copyDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                       optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback) raises(WebAPIException);
    void moveFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
                  optional ErrorCallback? errorCallback) raises(WebAPIException);
    void moveDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                       optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback) raises(WebAPIException);
    void rename(Path path, DOMString newName, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback)
                raises(WebAPIException);
    void listDirectory(Path path, ListDirectorySuccessCallback successCallback, optional ErrorCallback? errorCallback,
                       optional FileFilter? filter) raises(WebAPIException);
    DOMString toURI(Path path) raises(WebAPIException);
    boolean isFile(Path path) raises(WebAPIException);
    boolean isDirectory(Path path) raises(WebAPIException);
    boolean pathExists(Path path) raises(WebAPIException);
    DOMString getDirName(DOMString path);
    void resolve(DOMString location, FileSuccessCallback onsuccess, optional ErrorCallback? onerror, optional FileMode? mode)
                 raises(WebAPIException);
    void getStorage(DOMString label, FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror)
                    raises(WebAPIException);
    void listStorages(FileSystemStorageArraySuccessCallback onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    long addStorageStateChangeListener(FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror)
                                       raises(WebAPIException);
    void removeStorageStateChangeListener(long watchId) raises(WebAPIException);
  };
```

**Since:** 1.0

This manager interface exposes the Filesystem base API and provides functionalities, such as determining root and default locations, resolving a given location into a file handle and registering filesystem listeners for filesystem events.

#### Attributes

- readonly  long maxNameLength

  The maximum file or directory name length for the current platform.

  **Since:** 5.0

  **Code example:**

  ```
  console.log("The maximum name length is " + tizen.filesystem.maxNameLength);
  ```

  Output example:

  ```
  The maximum name length is 255
  ```
- readonly  long maxPathLength

  The maximum path length limit for the current platform.

  **Since:** 1.0

  **Code example:**

  ```
  console.log("The maximum path length is " + tizen.filesystem.maxPathLength);
  ```

  Output example:

  ```
  The maximum path length is 4096
  ```

#### Methods

***openFile***

Opens a file or creates a file pointed by *path*.

```
FileHandle openFile(Path path, FileMode openMode, optional boolean makeParents);
```

**Since:** 5.0

If the operation succeeds, a file handle to the newly created or opened file is returned, otherwise an exception is thrown.

Following file open modes are supported:

- *a* - append mode. File position indicator is always set to the first position after the last character of the file and cannot be modified with seek operations. Write operations always append content to the end of the file. Original file content are not modified. Read operations cannot be performed. If the file does not exist, it is created.
- *r* - read mode. File position indicator is initially set to the beginning of the file and may be changed with seek operations. Write operations cannot be performed. Original file content may be read in this mode. If the file does not exist, NotFoundError is thrown.
- *rw* - read and write mode. File position indicator is initially set to the beginning of the file and may be changed with seek operations. Original file content may be read or modified in this mode. If the file does not exist, NotFoundError will be thrown.
- *rwo* - read and write mode, overwriting existing file content. File position indicator is initially set to the beginning of the file. Read and write operations may be performed. Original file content are deleted before opening the file. If the file does not exist, it is created.
- *w* - write mode. File position indicator is initially set to the beginning of the file and may be changed with seek operations. Read operations cannot be performed. Original file content are deleted before opening the file. If the file does not exist, it is created.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Privilege:** http://tizen.org/privilege/filesystem.write

**Remark:** Write permission is needed, when file is opened in modes: a, rw, rwo and w. Read permission is needed, when file is opened in modes: r, rw and rwo.

**Parameters:**

- **path**: Path to the file.
- **openMode**: Mode in which the file is to be opened.
- **makeParents** *[optional]*: Flag indicating whether lacking directories should be created. For instance, if method is invoked with parameter *path* equal to *`documents/path/to/dir/file.ext`* and there is no directory "path" in "documents" virtual root, directories "path", "to" and "dir" will be created, as well as the new file "file.ext". By default, *makeParents* is equal to true. Its value is ignored, when *openMode* is *r* or *rw*.

**Return value:**

- **FileHandle:** Object representing open file.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a file is not available for open or any other IO error occurs.
  - with error type NotFoundError, if the *path* does not point to an existing file.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
console.log("File opened for writing");
fileHandleWrite.writeString("Lorem ipsum dolor sit amet...");
console.log("String has been written to the file");
fileHandleWrite.close();

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
console.log("File opened for reading");
var fileContent = fileHandleRead.readString();
console.log("File content: " + fileContent);
fileHandleRead.close();
```

Output example:

```
File opened for writing
String has been written to the file
File opened for reading
File content: Lorem ipsum dolor sit amet...
```

***createDirectory***

Creates directory pointed by *path*.

```
void createDirectory(Path path, optional boolean makeParents, optional PathSuccessCallback? successCallback,
                     optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful directory creation invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if any of the input/output error occurs.
- NotFoundError, if directory given in *path* does not exist and *makeParents* is set to false.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **path:** Path to directory to create.
- **makeParents** *[optional]*: Flag indicating whether lacking directories should be created. For instance, if method is invoked with parameter *path* equal to documents/path/to/dir and there is no directory "path" in "documents" virtual root, directories "path", "to" and "dir" will be created. By default, *makeParents* is equal to true.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during directory creation: " + error.message);
}

function successCallback(path)
{
  console.log("The directory has been created, path to created directory: " + path);
  /* Directory can now be accessed. */
}

try
{
  tizen.filesystem.createDirectory(
      "documents/foo_dir/bar_dir", true, successCallback, errorCallback);
}
catch (error)
{
  console.log("Directory cannot be created: " + error.message);
}
```

Output example:

```
The directory has been created, path to created directory: documents/foo_dir/bar_dir
```

***deleteFile***

Deletes file pointed by *path*.

```
void deleteFile(Path path, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful file deletion invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if any of the input/output error occurs.
- NotFoundError, if the *path* does not point to an existing file.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **path:** Path to file.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during file deletion: " + error.message);
}

function successCallback(path)
{
  console.log("The file has been deleted, path to the parent of deleted file: " + path);
}

try
{
  tizen.filesystem.deleteFile("documents/foo", successCallback, errorCallback);
}
catch (error)
{
  console.log("File cannot be deleted: " + error.message);
}
```

Output example:

```
The file has been deleted, path to the parent of deleted file: documents
```

***deleteDirectory***

Deletes directory or directory tree under the current directory pointed by *path*.

```
void deleteDirectory(Path path, optional boolean recursive, optional PathSuccessCallback? successCallback,
                     optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful directory deletion invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if a directory is not empty and *recursive* is equal to false.
- NotFoundError, if the *path* does not point to an existing directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **path:** A path to directory.
- **recursive** *[optional]*: Flag indicating whether the deletion is recursive or not. If *recursive* is set to true the method will delete content of a given directory recursively. Otherwise, the method succeeds only if the directory is empty, on other cases *errorCallback* is called. By default, *recursive* is equal to true.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during directory deletion: " + error.message);
}

function successCallback(path)
{
  console.log("The directory has been deleted, path to the parent of deleted directory: " + path);
}

try
{
  tizen.filesystem.deleteDirectory("documents/foo_dir", true, successCallback, errorCallback);
}
catch (error)
{
  console.log("Directory cannot be deleted: " + error.message);
}
```

Output example:

```
The directory has been deleted, path to the parent of deleted directory: documents
```

***copyFile***

Copies file from location pointed by *sourcePath* to *destinationPath*.

```
void copyFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
              optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful file copying invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if any of the input/output error occurs.
- NotFoundError, if the *sourcePath* does not point to an existing file.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **sourcePath:** Path to file.
- **destinationPath:** Path for copied file. The path must consist of path to an existing directory concatenated with '/' and the name of new file.
- **overwrite** *[optional]*: Flag indicating whether to overwrite an existing file. If *overwrite* is set to true and file pointed by *destinationPath* already exists, the method will overwrite the file. Otherwise, if a file with conflicting name already exists *errorCallback* is called. By default, *overwrite* is equal to *`false`*.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value. For example, the *sourcePath* or the *destinationPath* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during copy operation: " + error.message);
}

function successCallback(path)
{
  console.log("The file has been copied, path to copied file: " + path);
  /* File copy can now be accessed. */
}

try
{
  tizen.filesystem.copyFile("documents/foo", "documents/bar", true, successCallback, errorCallback);
}
catch (error)
{
  console.log("Copy operation cannot be performed: " + error.message);
}
```

Output example:

```
The file has been copied, path to copied file: documents/bar
```

***copyDirectory***

Recursively copies directory pointed by *sourcePath* to *destinationPath*.

```
void copyDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                   optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

**Since:** 5.0

The method merges content of the directory pointed by *sourcePath* with content of the directory pointed by *destinationPath*, if exists. If the directory pointed by *destinationPath* does not exist, it is created.

Successful directory copying invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if a directory with conflicting name already exists and *overwrite* is equal to false or any of the input/output error occurs.
- NotFoundError, if the *sourcePath* does not point to an existing directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **sourcePath:** Path to directory.
- **destinationPath:** Path for copied directory. The path must consist of path to an existing directory concatenated with '/' and the name of destination directory.
- **overwrite** *[optional]*: Flag indicating whether to overwrite existing content. If *overwrite* is equal to true, the file or directory with conflicting name will be overwritten. Otherwise, *errorCallback* will be called with *IOError*. By default, *overwrite* is equal to *`false`*.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value. For example, the *sourcePath* or the *destinationPath* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during copy operation: " + error.message);
}

function successCallback(path)
{
  console.log("The directory has been copied, path to copied directory: " + path);
  /* Directory copy can now be accessed. */
}

try
{
  tizen.filesystem.copyDirectory(
      "documents/foo_dir", "documents/bar_dir", true, successCallback, errorCallback);
}
catch (error)
{
  console.log("Copy operation cannot be performed: " + error.message);
}
```

Output example:

```
The directory has been copied, path to copied directory: documents/bar_dir
```

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred: " + error.message);
}

function createFooDirCallback()
{
  tizen.filesystem.createDirectory(
      "documents/foo_dir/dir_2", true, createFileCallback, errorCallback);
}

function listCallback(files, path)
{
  console.log("Found inside " + path + " directory:");
  for (var i = 0; i < files.length; i++)
  {
    console.log(files[i]);
  }
}

function successCallback(path)
{
  console.log("The directory has been created and copied, path to directory: " + path);
  /* Directory 'documents/bar_dir' content is as below: */
  /* documents/bar_dir/dir_1 */
  /* documents/bar_dir/dir_2 */
  /* documents/bar_dir/dir_1/file */
  tizen.filesystem.listDirectory("documents/bar_dir", listCallback, errorCallback);
  tizen.filesystem.listDirectory("documents/bar_dir/dir_1", listCallback, errorCallback);
}

function createFileCallback()
{
  tizen.filesystem.openFile("documents/foo_dir/dir_1/file", "w").close();

  try
  {
    tizen.filesystem.copyDirectory(
        "documents/foo_dir", "documents/bar_dir", true, successCallback, errorCallback);
  }
  catch (error)
  {
    console.log("Copy operation cannot be performed: " + error.message);
  }
}

tizen.filesystem.createDirectory(
    "documents/foo_dir/dir_1", true, createFooDirCallback, errorCallback);
```

Output example:

```
The directory has been created and copied, path to directory: documents/bar_dir
Found inside documents/bar_dir directory:
dir_1
dir_2
Found inside documents/bar_dir/dir_1 directory:
file
```

***moveFile***

Moves file pointed by *sourcePath* to *destinationPath*.

```
void moveFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
              optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful file moving invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if a file with conflicting name already exists and *overwrite* is equal to false or any of the input/output error occurs.
- NotFoundError, if the *sourcePath* or *destinationPath* does not point to an existing file or directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **sourcePath:** Path to file.
- **destinationPath:** A destination directory path to move the file to.
- **overwrite** *[optional]*: Flag indicating whether to overwrite an existing file. If *overwrite* is set to true and file with the same name in *destinationPath* already exists, the method will overwrite the file. Otherwise, if a file with conflicting name already exists *errorCallback* is called. By default, *overwrite* is equal to *`false`*.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value. For example, the *sourcePath* or the *destinationPath* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during move operation: " + error.message);
}

function successCallback(path)
{
  console.log("The file has been moved, path to moved file: " + path);
  /* Moved file can now be accessed. */
}

try
{
  tizen.filesystem.moveFile(
      "documents/foo", "documents/foo_dir/", false, successCallback, errorCallback);
}
catch (error)
{
  console.log("Move operation cannot be performed: " + error.message);
}
```

Output example:

```
The file has been moved, path to moved file: documents/foo_dir/foo
```

***moveDirectory***

Recursively moves directory pointed by *sourcePath* to *destinationPath*.

```
void moveDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                   optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

**Since:** 5.0

The method merges content of the directory pointed by *sourcePath* with content of the directory with the same name in *destinationPath*, if exists.

Successful directory moving invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if a directory with conflicting name already exists and *overwrite* is equal to false or any of the input/output error occurs.
- NotFoundError, if the *sourcePath* or *destinationPath* does not point to an existing directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **sourcePath:** A path to directory.
- **destinationPath:** A destination directory path to move the directory to.
- **overwrite** *[optional]*: Flag indicating whether to overwrite existing content. If *overwrite* is equal to true, the file or directory with conflicting name will be overwritten. Otherwise, *errorCallback* will be called with *IOError*. By default, *overwrite* is equal to *`false`*.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value. For example, the *sourcePath* or the *destinationPath* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during move operation: " + error.message);
}

function successCallback(path)
{
  console.log("The directory has been moved, path to moved directory: " + path);
  /* Moved directory can now be accessed. */
}

try
{
  tizen.filesystem.moveDirectory(
      "documents/foo_dir", "documents/bar_dir/", false, successCallback, errorCallback);
}
catch (error)
{
  console.log("Move operation cannot be performed: " + error.message);
}
```

Output example:

```
The directory has been moved, path to moved directory: documents/bar_dir/foo_dir
```

***rename***

Renames file or directory located in *path* to name *newName*.

```
void rename(Path path, DOMString newName, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback);
```

**Since:** 5.0

Successful renaming invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if a file or a directory with conflicting name already exists or any of the input/output error occurs.
- NotFoundError, if the *path* does not point to an existing file or directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **path:** A path to directory or file.
- **newName:** A new name of directory or file.
- **successCallback** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* or *newName* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during rename operation: " + error.message);
}

function successCallback(path)
{
  console.log("The file has been renamed, path to renamed file or directory: " + path);
}

try
{
  tizen.filesystem.rename("documents/foo", "bar", successCallback, errorCallback);
}
catch (error)
{
  console.log("Rename operation cannot be performed: " + error.message);
}
```

Output example:

```
The file has been renamed, path to renamed file or directory: documents/bar
```

***listDirectory***

Lists directory content located in *path*.

```
void listDirectory(Path path, ListDirectorySuccessCallback successCallback, optional ErrorCallback? errorCallback,
                   optional FileFilter? filter);
```

**Since:** 5.0

Successful listing of directory content invokes *successCallback* function, if specified. In case of failure *errorCallback* function is invoked, if specified.

If the filter is passed and contains valid values, only those directories or files in the directory that match the filter criteria specified in the *FileFilter* interface are returned in successCallback method. If the filter is null or undefined the implementation must return the full list of files in the directory.

If the directory does not contain any files or directories, or the filter criteria do not match with any files or directories, the *successCallback* is invoked with an empty array.

The *ErrorCallback* is launched with these error types:

- IOError, if any of the input/output error occurs.
- NotFoundError, if the *path* does not point to an existing directory.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **path:** A path to directory.
- **successCallback:** Callback function to be invoked on success.
- **errorCallback** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **filter** *[optional]* *[nullable]*: Filter to restrict the listed files.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value. For example, the *path* is invalid.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
function errorCallback(error)
{
  console.log("An error occurred, during directory listing: " + error.message);
}

function successCallback(files, path)
{
  console.log("Found directories in " + path + " directory:");
  for (var i = 0; i < files.length; i++)
  {
    console.log(files[i]);
  }
}

try
{
  var start = new Date("Jan 01 2018 00:00:00");
  tizen.filesystem.listDirectory("documents/", successCallback, errorCallback,
      {name: "foo_%", isDirectory: true, startModified: start});
}
catch (error)
{
  console.log("Directory listing cannot be performed: " + error.message);
}
```

Output example:

```
Found directories in documents/ directory:
foo_dir_c
foo_dir_b
foo_dir_d
foo_dir_a
```

***toURI***

Converts *path* to file URI.

```
DOMString toURI(Path path);
```

**Since:** 5.0

**Remark:** The function does not check if *path* exists in filesystem.

**Parameters:**

- **path:** A path to a file or a directory.

**Return value:**

- **DOMString:** [File URI](https://tools.ietf.org/html/rfc8089) for given path.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.

**Code example:**

```
var path1 = tizen.filesystem.toURI("documents/directory/file.ext");
var path2 = tizen.filesystem.toURI("/opt/usr/home/owner/content/Documents/directory/file.ext");
var path3 =
    tizen.filesystem.toURI("file:///opt/usr/home/owner/content/Documents/directory/file.ext");
/* All above paths point to the same file. */

console.log(path1);
console.log(path2);
console.log(path3);

var mmcPath = tizen.filesystem.toURI("removable_sda1/Documents/directory/file");
console.log(mmcPath);
```

Output example:

```
file:///opt/usr/home/owner/content/Documents/directory/file.ext
file:///opt/usr/home/owner/content/Documents/directory/file.ext
file:///opt/usr/home/owner/content/Documents/directory/file.ext
file:///opt/media/USBDriveA1/Documents/directory/file
```

***isFile***

Checks if given *path* points to a file.

```
boolean isFile(Path path);
```

**Since:** 5.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **path:** A path to be tested.

**Return value:**

- **boolean:** true if *path* points to a file, false otherwise.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type IOError, if any of the input/output error occurs.
  - with error type NotFoundError, if the *path* does not point to an existing file or directory.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
console.log("documents/foo_file is " +
            (tizen.filesystem.isFile("documents/foo_file") ? "file" : "directory"));
```

Output example:

```
documents/foo_file is file
```

***isDirectory***

Checks if given *path* points to a directory.

```
boolean isDirectory(Path path);
```

**Since:** 5.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **path:** A path to be tested.

**Return value:**

- **boolean:** true if *path* points to a directory, false otherwise.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type IOError, if any of the input/output error occurs.
  - with error type NotFoundError, if the *path* does not point to an existing file or directory.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
console.log("documents/foo_dir is " +
            (tizen.filesystem.isDirectory("documents/foo_dir") ? "directory" : "file"));
```

Output example:

```
documents/foo_dir is directory
```

***pathExists***

Checks if given *path* exists.

```
boolean pathExists(Path path);
```

**Since:** 5.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **path:** A path to be tested.

**Return value:**

- **boolean:** true if *path* points to a existing element, false otherwise.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError, if the *path* is invalid.
  - with error type IOError, if input/output error occurs.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
console.log("documents/foo " +
            (tizen.filesystem.pathExists("documents/foo") ? "exists" : "does not exist"));
```

Output example:

```
documents/foo does not exist
```

***getDirName***

Returns path to directory for given *path*.

```
DOMString getDirName(DOMString path);
```

**Since:** 5.0

Strips trailing '/', then breaks *path* into two components by last *path* separator, returns first component.

**Remark:** This function does not check if *path* is valid or exists in filesystem.

**Parameters:**

- **path:** Path to file or directory.

**Return value:**

- **DOMString:** Path to directory for given path.

**Code example:**

```
console.log(tizen.filesystem.getDirName("/home/owner/media/Documents"));
```

Output example:

```
"/home/owner/media"
```

***resolve***

Resolves a location to a file handle after validating it.

**Deprecated.** Since 5.0

```
void resolve(DOMString location, FileSuccessCallback onsuccess, optional ErrorCallback? onerror, optional FileMode? mode);
```

**Since:** 1.0

A *location* can contain a virtual path like "documents/some_file.txt" or a file URI like "file:///my_strange_path/some_file.png". A *location* is not allowed to contain the "." or ".." directory entries inside its value.

The list of root locations that must be supported by a compliant implementation are:

- documents - The default folder in which text documents (such as pdf, doc...) are stored by default in a device. For example, in some platforms it corresponds to the "My Documents" folder.
- images - The default folder in which still images, like pictures (in formats including jpg, gif, png, etc.), are stored in the device by default. For example, in some platforms it corresponds to the "My Images" folder.
- music - The default folder in which sound clips (in formats including mp3, aac, etc.) are stored in the device by default. For example, in some platforms it corresponds to the "My Music" folder.
- videos - The default folder in which video clips (in formats including avi, mp4, etc.) are stored in the device by default. For example, in some platforms it corresponds to the "My Videos" folder.
- downloads - The default folder in which downloaded files (from sources including browser, e-mail client, etc.) are stored by default in the device. For example, in some platforms it corresponds to the "Downloads" folder.
- ringtones - The default folder in which ringtones (such as mp3, etc.) are stored in the device.
- camera - The default folder in which pictures and videos taken by a device are stored.
- wgt-package - The read-only folder to which the content of a widget file is extracted.
- wgt-private - The private folder in which a widget stores its information. This folder must be accessible only to the same widget and other widgets or applications must not be able to access the stored information.
- wgt-private-tmp - Temporary, the private folder in which a widget can store data that is available during a widget execution cycle. Content of this folder can be removed from this directory when the widget is closed or the Web Runtime is restarted. This folder must be accessible only to the same widget and other widgets or applications must not be able to access it.

The *mode* parameter specifies whether the resulting *File* object has read-only access (r access), read and write access (rw access), append access (a access), or write access (w access) to the root location containing directory tree. Permission for the requested access is obtained from the security framework. Once the resulting *File* object has access, access is inherited by any other *File* objects that are derived from this instance without any further reference to the security framework, as noted in descriptions of certain methods of *File*.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value. For example, the mode is w for the read-only virtual roots (wgt-package and ringtones).
- NotFoundError - If the location input argument does not correspond to a valid location.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Remark:** camera location is supported since Tizen 2.3. If a device does not support camera, NotSupportedError will be thrown.

**Parameters:**

- **location:** Location to resolve that can be a virtual path or file URI.
- **onsuccess:** Callback method to be invoked when the location has been successfully resolved, passing the newly created *File* object.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.
- **mode** *[optional]* *[nullable]*: Optional value to indicate the file access mode on all files and directories that can be reached from the *File* object passed to onsuccess.
  Default value of this parameter is rw if absent or null.

**Exceptions:**

- WebAPIException
  - with error type NotSupportedError, if this feature is not supported (e.g. in the case of "camera" virtual path if the device does not support camera), or if mode has been set to "rwo", which was introduced in tizen version 5.0
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any of the input parameters is not compatible with the expected type for that parameter.

**Code example:**

```
tizen.filesystem.resolve("images",
    function(dir)
    {
      console.log("Images are stored in " + dir.path);
    },
    function(e)
    {
      console.log("Error: " + e.message);
    },
    "r");
```

***getStorage***

Gets information about a storage based on its label.
For example: "MyThumbDrive", "InternalFlash".

```
void getStorage(DOMString label, FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror);
```

**Since:** 1.0

The *onsuccess* method receives the data structure as an input argument containing additional information about the drive.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- NotFoundError - If no drive was found with the given label.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **label:** Storage label.
- **onsuccess:** Callback method to be invoked when the list of storages is available, passing the storage list to the callback.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
function onStorage(storage)
{
  /* Do something. */
}

function onStorageError(e)
{
  console.log("Storage not found: " + e.message);
}

tizen.filesystem.getStorage("music", onStorage, onStorageError);
```

***listStorages***

Lists the available storages (both internal and external) on a device. The onsuccess method receives a list of the data structures as input argument containing additional information about each drive found. It can get storages that would have a label named as "internal0", virtual roots (images, documents, ...), "removable1", "removable2". "removable1" label is used to resolve sdcard and "removable2" label is used to resolve USB host, if supported. The vfat filesystem used to sdcard filesystem widely is not case-sensitive. If you want to handle the file on sdcard, you need to consider
case-sensitive filenames are regarded as same name.

```
void listStorages(FileSystemStorageArraySuccessCallback onsuccess, optional ErrorCallback? onerror);
```

**Since:** 1.0

Labels can differ depending on platform implementation.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **onsuccess:** Callback method to be invoked when a list of storage is available and passing the storage list to the callback.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
function alertForCorruptedRemovableDrives(storages)
{
   for (var i = 0; i < storages.length; i++)
   {
      if (storages[i].type != "EXTERNAL")
         continue;
      if (storages[i].state == "UNMOUNTABLE")
         console.log("External drive " + storages[i].label + " is corrupted.");
   }
}

tizen.filesystem.listStorages(alertForCorruptedRemovableDrives);
```

***addStorageStateChangeListener***

Adds a listener to subscribe to notifications when a change in storage state occurs.

```
long addStorageStateChangeListener(FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror);
```

**Since:** 1.0

The most common usage for this method is to watch for any additions and removals of external storages.

When executed, it returns a subscription identifier that identifies the watch operation. After returning the identifier, the watch operation is started asynchronously. The onsuccess method will be invoked every time a storage state changes. If the attempt fails, the onerror if present will be invoked with the relevant error type.

The watch operation must continue until the removeStorageStateChangeListener() method is called with the corresponding subscription identifier.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **onsuccess**: Callback method to be invoked when any change is made to storage state.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error occurs during the watch process.

**Return value:**

- **long**: Subscription identifier.

**Exceptions:**

- WebAPIException
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).
  - with error type TypeMismatchError, if any input parameter is not compatible with the expected type for that parameter.
  - with error type UnknownError, if any other error occurs.

**Code example:**

```
var watchID;
function onStorageStateChanged(storage)
{
  if (storage.state == "MOUNTED") console.log("Storage " + storage.label + " was added!");
}

watchID = tizen.filesystem.addStorageStateChangeListener(onStorageStateChanged);
```

***removeStorageStateChangeListener***

Removes a listener to unsubscribe from a storage watch operation.

```
void removeStorageStateChangeListener(long watchId);
```

**Since:** 1.0

If the *watchId* argument is valid and corresponds to a subscription already in place, the watch process will be stopped and no further callbacks will be invoked. Otherwise, the method call has no effect.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **watchId**: Subscription identifier.

**Exceptions:**

- WebAPIException
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).
  - with error type UnknownError, if any other error occurs.

**Code example:**

```
var watchID;
function onStorageStateChanged(storage)
{
  if (storage.state == "MOUNTED") console.log("Storage " + storage.label + " was added!");
  tizen.filesystem.removeStorageStateChangeListener(watchID);
}

watchID = tizen.filesystem.addStorageStateChangeListener(onStorageStateChanged);
```

### 2.3. FileSystemStorage

The FileSystemStorage interface gives additional information about a storage, such as if the device is mounted, if it is a removable drive or not, or the device's name.

```
[NoInterfaceObject] interface FileSystemStorage {
    readonly attribute DOMString label;

    readonly attribute FileSystemStorageType type;

    readonly attribute FileSystemStorageState state;
  };
```

**Since:** 1.0

To retrieve the mount point, the resolve() method should be used using the label as argument.

#### Attributes

- readonly  DOMString label

  The storage name.

  This attribute is used as an input for methods such as getStorage() and also used as *location* parameter for File.resolve() and FileSystemManager.resolve().

  **Since:** 1.0
- readonly  FileSystemStorageType type

  The storage type as internal or external.

  **Since:** 1.0
- readonly  FileSystemStorageState state

  The storage state as mounted or not.

  **Since:** 1.0

### 2.4. FileHandle

Object representing file, used for read/write operations.

```
[NoInterfaceObject] interface FileHandle {
    readonly attribute Path path;
    long long seek(long long offset, optional BaseSeekPosition whence) raises(WebAPIException);
    void seekNonBlocking(long long offset, optional SeekSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                         optional BaseSeekPosition whence) raises(WebAPIException);
    DOMString readString(optional long long? count, optional DOMString inputEncoding) raises(WebAPIException);
    void readStringNonBlocking(optional ReadStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                               optional long long count, optional DOMString inputEncoding) raises(WebAPIException);
    long long writeString(DOMString inputString, optional DOMString outputEncoding) raises(WebAPIException);
    void writeStringNonBlocking(DOMString inputString, optional WriteStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                                optional DOMString outputEncoding) raises(WebAPIException);
    Blob readBlob(optional long long size) raises(WebAPIException);
    void readBlobNonBlocking(optional ReadBlobSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size)
                             raises(WebAPIException);
    void writeBlob(Blob blob) raises(WebAPIException);
    void writeBlobNonBlocking(Blob blob, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    Uint8Array readData(optional long long size) raises(WebAPIException);
    void readDataNonBlocking(optional ReadDataSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size)
                             raises(WebAPIException);
    void writeData(Uint8Array data) raises(WebAPIException);
    void writeDataNonBlocking(Uint8Array data, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror)
                              raises(WebAPIException);
    void flush() raises(WebAPIException);
    void flushNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    void sync() raises(WebAPIException);
    void syncNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    void close() raises(WebAPIException);
    void closeNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
  };
```

**Since:** 5.0

Each read or write operation moves position in file forwards to the end of read/written data (there is an underlying file position's indicator).

**Remark:** Due to multibyte UTF-8 encoding, if current file's pointer does not point to beginning of multibyte sequence (see: UTF-16, emoji), using [seek()](#FileHandle::seek) combined with UTF-8 [readString()](#FileHandle::readString) will result in string starting from valid character. Incomplete byte sequence at the beginning may be omitted. Be aware about using seek and write methods together. It can result in writing in the middle of multibyte sequence, which can lead to file with corrupted content.

#### Attributes

- readonly  Path path

  Path, as passed to [openFile](#FileSystemManager::openFile).

  **Since:** 5.0

#### Methods

***seek***

Sets position indicator in file stream to offset.

long long seek(long long offset, optional [BaseSeekPosition](#BaseSeekPosition) whence);

**Since:** 5.0

Note, that current position indicator value, can be obtained by calling seek(0, "CURRENT").

**Parameters:**

- **offset**: Number of bytes to shift the position relative to whence.
- **whence** *[optional]*: Determines position in file stream to which offset is added. Default value: "BEGIN".

**Return value:**

- **long long**: File position indicator.

**Exceptions:**

- WebAPIException
  - with error type IOError, if seek fails or any error related to file handle occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 44, 55, 66, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeData(dataToWrite);
fileHandleWrite.close();
console.log("Data has been written");

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var firstThreeBytes = fileHandleRead.readData(3);
console.log("First three bytes: " + firstThreeBytes);
var position =
    fileHandleRead.seek(-3, "END");  /* Moving to position three bytes to the end of file. */
var lastThreeBytes = fileHandleRead.readData(3);
console.log("Last three bytes: " + lastThreeBytes);
fileHandleRead.seek(3, "BEGIN");  /* Moving to position at third byte. */
var bytesBetween = fileHandleRead.readData(position - 3);
console.log("Bytes between: " + bytesBetween);
fileHandleRead.close();
```

Output example:

```
Data has been written
First three bytes: 11,21,31
Last three bytes: 71,81,91
Bytes between: 44,55,66
```

***seekNonBlocking***

Sets position indicator in file stream to offset.

```
void seekNonBlocking(long long offset, optional SeekSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                     optional BaseSeekPosition whence);
```

**Since:** 5.0

Successful seek operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if any error related to file handle occurs.

Note, that current position indicator value, can be obtained in SeekSuccessCallback by calling seekNonBlocking(0, "CURRENT"). seekNonBlocking is executed in background and does not block further instructions.

**Parameters:**

- **offset**: Number of bytes to shift the position relative to whence.
- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **whence** *[optional]*: Determines position in file stream to which offset is added. Default value: "BEGIN".

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeStringNonBlocking("Lorem ipsum dolor sit amet...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });

/* Moving to position 3 bytes to the end of file to alter three dots ("..."). */
fileHandleWrite.seekNonBlocking(-3,
    function(new_position)
    {
      console.log("Moved to position: " + new_position);
    },
    function(error)
    {
      console.log(error);
    },
    "END");
fileHandleWrite.writeStringNonBlocking(", consectetur adipiscing elit...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });

/* Moving to position 3 bytes to the end of file to alter three dots ("..."). */
fileHandleWrite.seekNonBlocking(-3,
    function(new_position)
    {
      console.log("Moved to position: " + new_position);
    },
    function(error)
    {
      console.log(error);
    },
    "END");
fileHandleWrite.writeStringNonBlocking(", sed do eiusmod...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
/* ReadStringSuccessCallback should be executed. */
fileHandleRead.readStringNonBlocking(
    function(output)
    {
      console.log("File content: " + output);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Number of bytes written: 29
Moved to position: 26
Number of bytes written: 32
Moved to position: 55
Number of bytes written: 19
File handle closed
File content: Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod...
File handle closed
```

***readString***

Reads file content as string.

```
DOMString readString(optional long long? count, optional DOMString inputEncoding);
```

**Since:** 5.0

Sets file handle position indicator at the end of read data. Reads given number of characters.

**Remark:** Resulting string can have *length* larger than *count*, due to possible UTF-16 surrogate pairs in it. String length in JavaScript is counted in UTF-16 encoding, so for example string containing one emoji (surrogate of two UTF-16) character will have *length* of two.

**Parameters:**

- **count** *[optional]* *[nullable]*: Number of characters to read from file. If none is given, method attempts to read whole file.
- **inputEncoding** *[optional]*: Default value: "UTF-8". Encoding to use for read operation on the file, at least the following encodings must be supported:

  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding

  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" Latin-1 encoding

**Return value:**

- **DOMString**: String with data read from file.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *count* exceeds maximum value supported by the device.
  - with error type IOError, if read fails or any error related to file handle occurs.
  - with error type NotSupportedError, if the given encoding is not supported.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
console.log("File opened for writing");
fileHandleWrite.writeString("Lorem ipsum dolor sit amet...");
console.log("String has been written to the file");
fileHandleWrite.close();

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
console.log("File opened for reading");
var fileContent = fileHandleRead.readString();
console.log("File content: " + fileContent);
fileHandleRead.close();
```

Output example:

```
File opened for writing
String has been written to the file
File opened for reading
File content: Lorem ipsum dolor sit amet...
```

***readStringNonBlocking***

Reads file content as string.

```
void readStringNonBlocking(optional ReadStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                           optional long long count, optional DOMString inputEncoding);
```

**Since:** 5.0

Reads given number of characters. Sets file handle position indicator at the end of read data. readStringNonBlocking is executed in background and does not block further instructions.

Successful read operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if read fails or any error related to file handle occurs.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function with read data from file to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **count** *[optional]*: Number of characters to read from file. If none is given, method attempts to read whole file.
- **inputEncoding** *[optional]*: Default value: "UTF-8". Encoding to use for read operation on the file, at least the following encodings must be supported:

  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding

  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" Latin-1 encoding

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *count* exceeds maximum value supported by the device.
  - with error type NotSupportedError, if the given encoding is not supported.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
console.log("File opened for writing");
fileHandleWrite.writeStringNonBlocking("Lorem ipsum dolor sit amet...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
/* ReadStringSuccessCallback should be executed. */
fileHandleRead.readStringNonBlocking(
    function(output)
    {
      console.log("File content: " + output);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
File opened for writing
Number of bytes written: 29
File handle closed
File content: Lorem ipsum dolor sit amet...
File handle closed
```

***writeString***

Writes inputString content to a file.

```
long long writeString(DOMString inputString, optional DOMString outputEncoding);
```

**Since:** 5.0

Sets file handle position indicator at the end of written data.

**Parameters:**

- **inputString**: String value to be written to a file.
- **outputEncoding** *[optional]*: Default value: UTF-8. Encoding to use for write operation on the file, at least the following encodings must be supported:
  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding
  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" Latin-1 encoding

**Return value:**

- **long long**: Number of bytes written (can be more than *inputString* length for multibyte encodings and will never be less)

**Exceptions:**

- WebAPIException
  - with error type IOError, if input/output error occurs.
  - with error type NotSupportedError, if the given encoding is not supported.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
console.log("File opened for writing");
fileHandleWrite.writeString("Lorem ipsum dolor sit amet...");
console.log("String has been written to the file");
fileHandleWrite.close();

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
console.log("File opened for reading");
var fileContent = fileHandleRead.readString();
console.log("File content: " + fileContent);
fileHandleRead.close();
```

Output example:

```
File opened for writing
String has been written to the file
File opened for reading
File content: Lorem ipsum dolor sit amet...
```

***writeStringNonBlocking***

Writes inputString content to a file.

```
void writeStringNonBlocking(DOMString inputString, optional WriteStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                            optional DOMString outputEncoding);
```

**Since:** 5.0

Sets file handle position indicator at the end of written data. writeStringNonBlocking is executed in background and does not block further instructions.

Successful write operation invokes *successCallback* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if write fails or any error related to file handle occurs.

**Parameters:**

- **inputString**: String value to be written to a file.
- **onsuccess** *[optional]* *[nullable]*: Callback function with a number of bytes written as parameter to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **outputEncoding** [optional]: Default value: "UTF-8". Encoding to use for write operation on the file, at least the following encodings must be supported:
  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding
  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" Latin-1 encoding

**Exceptions:**

- WebAPIException
  - with error type NotSupportedError, if the given encoding is not supported.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeStringNonBlocking("Lorem ipsum dolor sit amet...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
/* ReadStringSuccessCallback should be executed. */
fileHandleRead.readStringNonBlocking(
    function(output)
    {
      console.log("File content: " + output);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Number of bytes written: 29
File handle closed
File content: Lorem ipsum dolor sit amet...
File handle closed
```

***readBlob***

Reads file content as [Blob](#Blob).

```
Blob readBlob(optional long long size);
```

**Since:** 5.0

Sets file handle position indicator at the end of read data.

**Parameters:**

- **size** *[optional]*: Size in bytes of data to read from file. If none is given, method attempts to read whole file.

**Return value:**

- **Blob**: Blob object with file content.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *size* exceeds maximum value supported by the device.
  - with error type IOError, if read fails or any error related to file handle occurs.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
var b = new Blob(["Lorem ipsum dolor sit amet..."], {type: "text/plain"});
fileHandleWrite.writeBlob(b);
fileHandleWrite.close();
console.log("Blob content has been written to file");

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var fileContentInBlob = fileHandleRead.readBlob();
fileHandleRead.close();
const reader = new FileReader();
/* Event fires after the blob has been read/loaded. */
reader.onloadend = function(content)
{
  const text = content.srcElement.result;
  console.log("File content: " + text);
};

/* Starts reading the blob as text. */
reader.readAsText(fileContentInBlob);
```

Output example:

```
Blob content has been written to file
File content: Lorem ipsum dolor sit amet...
```

***readBlobNonBlocking***

Reads file content as [Blob](#Blob).

```
void readBlobNonBlocking(optional ReadBlobSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size);
```

**Since:** 5.0

Sets file handle position indicator at the end of read data. readBlobNonBlocking is executed in background and does not block further instructions.

Successful read operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if read fails or any error related to file handle occurs.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function with [Blob](#Blob) object to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **size** *[optional]* *[nullable]*: Size in bytes of data to read from file. If none is given, method attempts to read whole file.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *size* exceeds maximum value supported by the device.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
var b = new Blob(["Lorem ipsum dolor sit amet..."], {type: "text/plain"});
fileHandleWrite.writeBlobNonBlocking(b,
    function()
    {
      console.log("Blob content has been written to file");
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
/* Creation of a reader capable of extracting Blob content. */
const reader = new FileReader();

/* Event fires after the blob has been read/loaded. */
reader.onloadend = function(content)
{
  const text = content.srcElement.result;
  console.log("File content: " + text);
};
function readBlobCallback(fileContentInBlob)
{
  reader.readAsText(fileContentInBlob);
}

/* readBlobCallback should be executed. */
fileHandleRead.readBlobNonBlocking(readBlobCallback, function(error)
{
  console.log(error);
});
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Blob content has been written to file
File handle closed
File handle closed
File content: Lorem ipsum dolor sit amet...
```

***writeBlob***

Writes [Blob](#Blob) to file.

```
void writeBlob(Blob blob);
```

**Since:** 5.0

Sets file handle position indicator at the end of written data.

**Parameters:**

- **blob**: Object of type Blob, which content will be written to a file.

**Exceptions:**

- WebAPIException
  - with error type IOError, if write fails or any error related to file handle occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
var b = new Blob(["Lorem ipsum dolor sit amet..."], {type: "text/plain"});
fileHandleWrite.writeBlob(b);
fileHandleWrite.close();
console.log("Blob content has been written to file");

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var fileContentInBlob = fileHandleRead.readBlob();
fileHandleRead.close();
console.log("File content has been read from file");
const reader = new FileReader();

/* Event fires after the blob has been read/loaded. */
reader.onloadend = function(content)
{
  const text = content.srcElement.result;
  console.log("File content: " + text);
};

/* Starts reading the blob as text. */
reader.readAsText(fileContentInBlob);
```

Output example:

```
Blob content has been written to file
File content has been read from file
File content: Lorem ipsum dolor sit amet...
```

***writeBlobNonBlocking***

Writes [Blob](#Blob) to file.

```
void writeBlobNonBlocking(Blob blob, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 5.0

Sets file handle position indicator at the end of written data. writeBlobNonBlocking is executed in background and does not block further instructions.

Successful write operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if write fails or any error related to file handle occurs.

**Parameters:**

- **blob**: Object of type Blob, which content will be written to a file.
- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
var b = new Blob(["Lorem ipsum dolor sit amet..."], {type: "text/plain"});
fileHandleWrite.writeBlobNonBlocking(b,
    function()
    {
      console.log("Blob content has been written to file");
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
/* Creation of a reader capable of extracting Blob content. */
const reader = new FileReader();

/* Event fires after the blob has been read/loaded. */
reader.onloadend = function(content)
{
  const text = content.srcElement.result;
  console.log("File content: " + text);
};
function readBlobCallback(fileContentInBlob)
{
  reader.readAsText(fileContentInBlob);
}

/* readBlobCallback should be executed. */
fileHandleRead.readBlobNonBlocking(readBlobCallback);
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Blob content has been written to file
File handle closed
File handle closed
File content: Lorem ipsum dolor sit amet...
```

***readData***

Reads file content as binary data.

```
Uint8Array readData(optional long long size);
```

**Since:** 5.0

Can be used in combination with [atob() or btoa()](https://dev.w3.org/html5/spec-LC/webappapis.html#atob) functions. Sets file handle position indicator at the end of read data.

**Parameters:**

- **size** *[optional]*: Size in bytes of data to read from file. If none is given, method attempts to read whole file.

**Return value:**

- **Uint8Array**: Read data as Uint8Array.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *size* exceeds maximum value supported by the device.
  - with error type IOError, if read fails or any error related to file handle occurs.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeData(dataToWrite);
fileHandleWrite.close();
console.log("Data has been written");

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var fileContentInUint8Array = fileHandleRead.readData();
fileHandleRead.close();
console.log("Data read from file: " + fileContentInUint8Array);
```

Output example:

```
Data has been written
Data read from file: 11,21,31,71,81,91
```

***readDataNonBlocking***

Reads file content as binary data.

```
void readDataNonBlocking(optional ReadDataSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size);
```

**Since:** 5.0

Can be used in combination with [atob() or btoa()](https://dev.w3.org/html5/spec-LC/webappapis.html#atob) functions. Sets file handle position indicator at the end of read data. readDataNonBlocking is executed in background and does not block further instructions.

Successful read operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if read fails or any error related to file handle occurs.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function with read data from file to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.
- **size** *[optional]* *[nullable]*: Size in bytes of data to read from file. If none is given, method attempts to read whole file.

**Exceptions:**

- WebAPIException
  - with error type InvalidValuesError if given *size* exceeds maximum value supported by the device.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeDataNonBlocking(dataToWrite,
    function(dataRead)
    {
      console.log("Write done");
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
fileHandleRead.readDataNonBlocking(
    function(dataRead)
    {
      console.log("Data read from file: " + dataRead);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Write done
File handle closed
Data read from file: 11,21,31,71,81,91
File handle closed
```

***writeData***

Writes binary data to file.

```
void writeData(Uint8Array data);
```

**Since:** 5.0

Can be used in combination with [atob() or btoa()](https://dev.w3.org/html5/spec-LC/webappapis.html#atob) functions. Sets file handle position indicator at the end of written data.

**Parameters:**

- **data**: An array of type Uint8Array, which content will be written to file as binary data.

**Exceptions:**

- WebAPIException
  - with error type IOError, if write fails or any error related to file handle occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeData(dataToWrite);
fileHandleWrite.close();
console.log("Data has been written");

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var fileContentInUint8Array = fileHandleRead.readData();
fileHandleRead.close();
console.log("Data read from file: " + fileContentInUint8Array);
```

Output example:

```
Data has been written
Data read from file: 11,21,31,71,81,91
```

***writeDataNonBlocking***

Writes binary data to file.

```
void writeDataNonBlocking(Uint8Array data, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 5.0

Can be used in combination with [atob() or btoa()](https://dev.w3.org/html5/spec-LC/webappapis.html#atob) functions. Sets file handle position indicator at the end of written data. writeDataNonBlocking is executed in background and does not block further instructions.

Successful write operation invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if write fails or any error related to file handle occurs.

**Parameters:**

- **data**: An array of type Uint8Array, which content will be written to file as binary data.
- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeDataNonBlocking(dataToWrite,
    function(dataRead)
    {
      console.log("Write done");
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - below code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
fileHandleRead.readDataNonBlocking(
    function(dataRead)
    {
      console.log("Data read from file: " + dataRead);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Write done
File handle closed
Data read from file: 11,21,31,71,81,91
File handle closed
```

***flush***

Flushes data.

```
void flush();
```

**Since:** 5.0

For file handles with permission to write, flush writes any changes made to file content to underlying buffer.

Flush does not ensure that data is written on storage device, it only synchronizes RAM with file descriptor. To ensure storage synchronization use *sync*, *close* or their asynchronous equivalent methods, which guarantee such synchronization.

**Exceptions:**

- WebAPIException
  - with error type IOError, if flush fails or any error related to file handle occurs.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
fileHandleWrite.writeString("Lorem ipsum dolor sit amet...");
console.log("Data has been written to file");

/* Calling flush() ensures that content has been written to file descriptor and can be read by any */
/* process. */
fileHandleWrite.flush();
console.log("Data has been flushed to system file buffer and now can be read");

var fileContent = fileHandleRead.readString();
console.log("Read data: " + fileContent);
fileHandleWrite.close();
fileHandleRead.close();
```

Output example:

```
Data has been written to file
Data has been flushed to system file buffer and now can be read
Read data: Lorem ipsum dolor sit amet...
```

***flushNonBlocking***

Flushes data.

```
void flushNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 5.0

For file handles with permission to write, flush writes any changes made to file content to underlying buffer.

Flush does not ensure that data is written on storage device, it only synchronizes RAM with file descriptor. To ensure storage synchronization use *sync*, *close* or their asynchronous equivalent methods, which guarantee such synchronization.

Successful flushing invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if flush fails or any error related to file handle occurs.

This method is asynchronous. Its execution will occur in background and after all previously commissioned background jobs will finish.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeStringNonBlocking("Lorem ipsum dolor sit amet...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });

/* Calling flushNonBlocking() ensures that content will be written to file descriptor */
/* and can be read by any process. */
fileHandleWrite.flushNonBlocking(
    function()
    {
      console.log("Data has been flushed to system file buffer and now can be read");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
fileHandleRead.readStringNonBlocking(
    function(output)
    {
      console.log("File content: " + output);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Number of bytes written: 29
Data has been flushed to system file buffer and now can be read
File content: Lorem ipsum dolor sit amet...
File handle closed
File handle closed
```

***sync***

Synchronizes data to storage device.

```
void sync();
```

**Since:** 5.0

The sync function is intended to force a physical write of data from the buffer cache and to assure that after a system crash or other failure that all data up to the time of the sync() call is recorded on the disk.

**Exceptions:**

- WebAPIException
  - with error type IOError, if sync fails or any error related to file handle occurs.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeData(dataToWrite);

/* Calling sync() forces a physical write of data, so it is safe */
/* even after system crash or power shut down. */
fileHandleWrite.sync();
console.log("Data has been synced");

/* close() method provides the same functionality as sync() and ends access to file. */
fileHandleWrite.close();
```

Output example:

```
Data has been synced
```

***syncNonBlocking*
**
Synchronizes data to storage device.

```
void syncNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 5.0

The syncNonBlocking function is intended to force a physical write of data from the buffer cache and to assure that after a system crash or other failure that all data up to the time of the syncNonBlocking() execution is recorded on the disk.

Successful syncing invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if sync fails or any error related to file handle occurs.

This method is asynchronous. Its execution will occur in background and after all previously commissioned background jobs will finish.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
var dataToWrite = new Uint8Array([11, 21, 31, 71, 81, 91]);
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeDataNonBlocking(dataToWrite,
    function(dataRead)
    {
      console.log("Write done");
    },
    function(error)
    {
      console.log(error);
    });

/* Calling syncNonBlocking() will force a physical write of data, so it will be safe */
/* even after system crash or power shut down. */
fileHandleWrite.syncNonBlocking(
    function()
    {
      console.log("Data has been synced");
    },
    function(error)
    {
      console.log(error);
    });

/* close() method provides the same functionality as sync() and ends access to file. */
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Write done
Data has been synced
File handle closed
```

***close***

Closes file handle.

```
void close();
```

**Since:** 5.0

Closes the given file stream. Closing file guarantees writing changes made to *FileHandle* to the storage device. Further operations on this file handle are not allowed.

**Remark:** This method is synchronous. If any asynchronous method was called before close, close will block further instructions until all background jobs finish execution. Note, that if file handle functions are put into any callbacks and this callback was not yet called, synchronous close will wait only for already ordered background jobs to finish, preventing successful execution of any further operations on closed file handle.

**Exceptions:**

- WebAPIException
  - with error type IOError, if close fails or any error related to file handle occurs.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeString("Lorem ipsum dolor sit amet...");
fileHandleWrite.close();
console.log("String has been written to the file");

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var positionOfFileEnd = fileHandleRead.seek(0, "END");
console.log("Seek operation done. Position of file end: " + positionOfFileEnd);
fileHandleRead.close();
console.log("File is now closed");
```

Output example:

```
String has been written to the file
Seek operation done. Position of file end: 29
File is now closed
```

***closeNonBlocking***

Closes file handle.

```
void closeNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 5.0

Closes the given file stream. Closing file guarantees writing changes made to *FileHandle* to the storage device. Further operations on this file handle are not allowed.

Successful closing invokes *onsuccess* function, if specified. In case of failure *onerror* function is invoked, if specified.

The *ErrorCallback* is launched with these error types:

- IOError, if close fails or any error related to file handle occurs.

This method is asynchronous. Its execution will occur in background and after all previously commissioned background jobs will finish.

**Parameters:**

- **onsuccess** *[optional]* *[nullable]*: Callback function to be invoked on success.
- **onerror** *[optional]* *[nullable]*: Callback function to be invoked when an error occurs.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.

**Code example:**

```
/* Opening file for write - file is created if not exists, */
/* otherwise existing file is truncated. */
var fileHandleWrite = tizen.filesystem.openFile("documents/file", "w");
fileHandleWrite.writeStringNonBlocking("Lorem ipsum dolor sit amet...",
    function(bytesCount)
    {
      console.log("Number of bytes written: " + bytesCount);
    },
    function(error)
    {
      console.log(error);
    });
fileHandleWrite.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });

/* Opening file for read - this code assumes that there is */
/* a file named "file" in documents directory. */
var fileHandleRead = tizen.filesystem.openFile("documents/file", "r");
var positionOfFileEnd = fileHandleRead.seekNonBlocking(0,
    function(new_position)
    {
      console.log("Moved to position: " + new_position);
    },
    function(error)
    {
      console.log(error);
    },
    "END");
fileHandleRead.closeNonBlocking(
    function()
    {
      console.log("File handle closed");
    },
    function(error)
    {
      console.log(error);
    });
```

Output example:

```
Number of bytes written: 29
File handle closed
Moved to position: 29
File handle closed
```

### 2.5. File

The File interface represents the file abstraction in use.

**Deprecated.** Since 5.0

```
[NoInterfaceObject] interface File {
  readonly attribute File? parent;
  readonly attribute boolean readOnly;
  readonly attribute boolean isFile;
  readonly attribute boolean isDirectory;
  readonly attribute Date? created;
  readonly attribute Date? modified;
  readonly attribute DOMString path;
  readonly attribute DOMString name;
  readonly attribute DOMString fullPath;
  readonly attribute unsigned long long fileSize;
  readonly attribute long length;
  DOMString toURI() raises(WebAPIException);
  void listFiles(FileArraySuccessCallback onsuccess, optional ErrorCallback? onerror, optional FileFilter? filter)
                 raises(WebAPIException);
  void openStream(FileMode mode, FileStreamSuccessCallback onsuccess, optional ErrorCallback? onerror, optional DOMString? encoding)
                  raises(WebAPIException);
  void readAsText(FileStringSuccessCallback onsuccess, optional ErrorCallback? onerror, optional DOMString? encoding)
                  raises(WebAPIException);
  void copyTo(DOMString originFilePath, DOMString destinationFilePath, boolean overwrite, optional SuccessCallback? onsuccess,
              optional ErrorCallback? onerror) raises(WebAPIException);
  void moveTo(DOMString originFilePath, DOMString destinationFilePath, boolean overwrite, optional SuccessCallback? onsuccess,
              optional ErrorCallback? onerror) raises(WebAPIException);
  File createDirectory(DOMString dirPath) raises(WebAPIException);
  File createFile(DOMString relativeFilePath) raises(WebAPIException);
  File resolve(DOMString filePath) raises(WebAPIException);
  void deleteDirectory(DOMString directoryPath, boolean recursive, optional SuccessCallback? onsuccess,
                       optional ErrorCallback? onerror) raises(WebAPIException);
  void deleteFile(DOMString filePath, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
};
```

**Since:** 1.0

The file object permissions for the file object location and tree rooted at that location depend upon the mode defined in the resolve method. When a File object creates a child File object, the new File object inherits its access rights from the parent object without any reference to the security framework, as noted in certain methods of File.

A file handle represents either a file or a directory:

- For a file, the *isFile* attribute is set to true.
- For a directory, the *isDirectory* attribute is set to true.

A file can be opened for both read and write operations, using a FileStream handle. A list of files and sub-directories can be obtained from a directory and a resolve method exists to resolve files or sub-directories more conveniently than processing directory listings.

A file handle representing a file can be opened for I/O operations, such as reading and writing.

A file handle representing a directory can be used for listing all files and directories rooted as the file handle location.

**Code example:**

```
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    /* Alerts each name of dir's content. */
    console.log(files[i].name);
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

/* List directory content. */
dir.listFiles(onsuccess, onerror);
```

#### Attributes

- readonly  File parent *[nullable]*

  The parent directory handle.

  **Deprecated.** Since 5.0

  This attribute is set to null if there is no parent directory. This also implies that this directory represents a root location.

  **Since:** 1.0

  **Code example:**

  ```
  /* List directory content. */
  dir.listFiles(onsuccess, onerror);

  function onsuccess(files)
  {
    for (var i = 0; i < files.length; i++)
    {
      /* Prints the file parent, must contain the */
      /* same value for all the files in the loop. */
      console.log("All the files should have the same parent " + files[i].parent);
    }
  }

  function onerror(error)
  {
    console.log(
        "The error " + error.message + " occurred when listing the files in the selected folder");
  }
  ```
- readonly  boolean readOnly

  The file/directory access state in the filesystem.

  **Deprecated.** Since 5.0

  This attribute is set to:

  - true - if object has read-only access at its location.
  - false - if object has write access at its location.

  This attribute represents the actual state of a file or directory in the filesystem. Its value is not affected by the mode used in FileSystemManager.resolve() that was used to create the *File* object from which this *File* object was obtained.

  **Since:** 1.0

  **Code example:**

  ```
  /* Lists directory content. */
  dir.listFiles(onsuccess, onerror);

  function onsuccess(files)
  {
    for (var i = 0; i < files.length; i++)
    {
      if (files[i].readOnly)
        console.log("Cannot write to file " + files[i].name);
      else
        console.log("Can write to file " + files[i].name);
    }
  }

  function onerror(error)
  {
    console.log(
        "The error " + error.message + " occurred when listing the files in the selected folder");
  }
  ```
- readonly  boolean isFile

  The flag indicating whether it is a file.

  **Deprecated.** Since 5.0

  This attribute can have the following values:

  - true if this handle is a file
  - false if this handle is a directory

  **Since:** 1.0
- readonly  boolean isDirectory

  The flag indicating whether it is a directory.

  **Deprecated.** Since 5.0

  This attribute can have the following values:

  - true if this handle is a directory
  - false if this handle is a file

  **Since:** 1.0
- readonly  Date created *[nullable]*

  The timestamp when a file is first created in the filesystem.

  **Deprecated.** Since 5.0

  This timestamp is equivalent to the timestamp when a call to createFile() succeeds.

  If the platform does not support this attribute, it will be null.

  It is unspecified and platform-dependent if the creation timestamp changes when a file is moved.

  **Since:** 1.0
- readonly  Date modified *[nullable]*

  The timestamp when the most recent modification is made to a file, usually when the last write operation succeeds.

  **Deprecated.** Since 5.0

  Opening a file for reading does not change the modification timestamp.

  If the platform does not support this attribute, it will be null.

  It is unspecified and platform-dependent if the modified timestamp changes when a file is moved.

  **Since:** 1.0

  **Code example:**

  ```
  console.log(file.modified);  /* Displays the modification timestamp. */
  ```
- readonly  DOMString path

  The path of a file after excluding its file name.

  **Deprecated.** Since 5.0

  It begins with the name of the root containing the file, followed by the path, including the directory containing the file, but excluding the file name.

  Except in some special cases of the File representing the root itself, the last character is always "/".

  For example, if a file is located at music/ramones/volume1/RockawayBeach.mp3, the path is music/ramones/volume1/.

  For example, if a directory is located at music/ramones/volume1, the path is music/ramones/.

  For the virtual roots, the path is same as the name of the virtual root. For example, if the root is music, then the path is music. If the root is documents, then the path is documents.

  **Since:** 1.0

  **Code example:**

  ```
  console.log(file.path);  /* Must be music/ if the file is music/foo.mp3. */
  ```
- readonly  DOMString name

  The file name after excluding the root name and any path components.

  **Deprecated.** Since 5.0

  This is the name of this file, excluding the root name and any other path components.

  For example, if a file is located at music/ramones/volume1/RockawayBeach.mp3, the *name* is "RockawayBeach.mp3".

  For example, if a directory is located at music/ramones/volume1, the *name* is be "volume1".

  For the special case of the root itself, the *name* is an empty string.

  **Since:** 1.0

  **Code example:**

  ```
  /* Must be foo.mp3 if the file path is music/foo.mp3. */
  console.log(file.name);
  ```
- readonly  DOMString fullPath

  The full path of a file.

  **Deprecated.** Since 5.0

  It begins with the name of the root containing the file, and including the name of the file or directory itself.

  For instance, if the RockawayBeach.mp3 file is located at music/ramones/volume1/, then the *fullPath* is music/ramones/volume1/RockawayBeach.mp3.

  For a directory, if the volume1 directory is located at music/ramones/, then the *fullPath* is music/ramones/volume1.

  For the special case of the root itself, if the root is music, then the *fullPath* is music.

  The *fullPath* is always equal to path + name.

  **Since:** 1.0

  **Code example:**

  ```
  /* Must be music/track1.mp3 if the file is music/track1.mp3. */
  console.log(file.fullPath);
  ```
- readonly  unsigned long long fileSize

  The size of this file, in bytes.

  **Deprecated.** Since 5.0

  If an attempt to read this attribute for a directory is made, undefined is returned. To retrieve the number of files and directories contained in the directory, use the *length* attribute.

  **Since:** 1.0

  **Code example:**

  ```
  /* Displays the file size. */
  console.log(file.fileSize);
  ```
- readonly  long length

  The number of files and directories contained in a file handle.

  **Deprecated.** Since 5.0

  If an attempt to read this attribute for a file is made, undefined is returned. To retrieve the size of a file, use the *fileSize* attribute.

  **Since:** 1.0

  **Code example:**

  ```
  /* "3" if the directory contains two files and one sub-directory. */
  console.log(file.length);
  ```

#### Methods

***toURI***

Returns a URI for a file to identify an entry (such as using it as the src attribute on an HTML img element). The URI has no specific expiration, it should be valid at least as long as the file exists.

**Deprecated.** Since 5.0

```
DOMString toURI();
```

**Since:** 1.0

If that URI corresponds to any of the public virtual roots (that is images, videos, music, documents and downloads) the URI must be globally unique and could be used by any widget.

If that URI corresponds to a file located in any a widget's private areas (such as wgt-package, wgt-private, wgt-private-tmp), the generated URI must be unique for that file and for the widget making the request (such as including some derived from the widget ID in the URI). These URIs must not be accessible to other widgets, apart from the one invoking this method.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Return value:**

- **DOMString**: URI that identifies the file or null if an error occurs.

**Exceptions:**

- WebAPIException
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).
  - with error type UnknownError, if any other error occurred.

**Code example:**

```
tizen.filesystem.resolve("music/ramones/RockawayBeach.mp3", function(file)
{
  var audio = new Audio(file.toURI());
  audio.play();
  console.log(file.toURI());
});
```

***listFiles***

Lists all files in a directory.

**Deprecated.** Since 5.0

```
void listFiles(FileArraySuccessCallback onsuccess, optional ErrorCallback? onerror, optional FileFilter? filter);
```

**Since:** 1.0

The list of files is passed as a File[] in onsuccess() and contains directories and files. However, the directories "." and ".." must not be returned. Each *File* object that is part of the array must inherit all the access rights (that is, one of the values in FileMode) from the *File* object in which this method is invoked.

If the filter is passed and contains valid values, only those directories and files in the directory that match the filter criteria specified in the *FileFilter* interface must be returned in the onsuccess() method. If no filter is passed, the filter is null or undefined, or the filter contains invalid values, the implementation must return the full list of files in the directory.

If the directory does not contain any files or directories, or the filter criteria do not match any files or directories, the onsuccess() is invoked with an empty array.

The ErrorCallback is launched with these error types:

- IOError - If the operation is launched on a file (not a directory).
- InvalidValuesError - If any of the input parameters contain an invalid value.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **onsuccess**: Callback method to be invoked when the list operation has been successfully completed.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.
- **filter** *[optional]* *[nullable]*: Criteria to restrict the listed files.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
function onsuccess(files)
{
  console.log("There are " + files.length + " in the selected folder");
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "r");
```

***openStream***

Opens the file in the given mode supporting a specified encoding.

**Deprecated.** Since 5.0

```
void openStream(FileMode mode, FileStreamSuccessCallback onsuccess, optional ErrorCallback? onerror, optional DOMString? encoding);
```

**Since:** 1.0

This operation is performed asynchronously. If the file is opened successfully, the onsuccess() method is invoked with a *FileStream* that can be used for reading and writing the file, depending on the mode. The returned *FileStream* instance includes a file pointer, which represents the current position in the file. The file pointer, by default, is at the start of the file, except in the case of opening a file in append ("a") mode, in which case the file pointer points to the end of the file.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- IOError - The operation is launched on a directory (not a file), the file is not valid or it does not exist.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **mode**: Mode in which the file is opened

  **"r"** for reading

  **"a"** for appending

  **"w"** for [over]writing

  **"rw"** for reading and writing
- **onsuccess**: Callback method to be invoked when a file has been opened.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.
- **encoding** *[optional]* *[nullable]*: Encoding to use for read/write operations on the file, at least the following encodings must be supported:

  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding

  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" latin1 encoding

  If no encoding is passed by the developer, then the default platform encoding must be used.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    console.log("File Name is " + files[i].name);  /* Displays file name. */
  }

  var testFile = documentsDir.createFile("test.txt");
  if (testFile != null)
  {
    testFile.openStream("w",
        function(fs)
        {
          fs.write("HelloWorld");
          fs.close();
        },
        function(e)
        {
          console.log("Error " + e.message);
        },
        "UTF-8");
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***readAsText***

Reads the content of a file as a DOMString.

**Deprecated.** Since 5.0

```
void readAsText(FileStringSuccessCallback onsuccess, optional ErrorCallback? onerror, optional DOMString? encoding);
```

**Since:** 1.0

If the operation is successfully executed, the onsuccess() method is invoked and a DOMString is passed as input parameter that represents the file content in the format determined by the *encoding* parameter.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- IOError - If the operation is launched on a directory (not a file), the file is not valid, or the file does not exist.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **onsuccess**: Callback method to be invoked when a file has been successfully read.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error occurs while reading a file.
- **encoding** *[optional]* *[nullable]*: Encoding for read/write operations on a file, at least the following encodings must be supported:

  "[UTF-8](http://www.ietf.org/rfc/rfc2279.txt)" default encoding

  "[ISO-8859-1](http://en.wikipedia.org/wiki/ISO/IEC_8859-1)" latin1 encoding

  If no encoding is passed by the developer, then the default platform encoding must be used.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    console.log("File Name is " + files[i].name);  /* Displays file name. */
    if (files[i].isDirectory == false)
    {
      files[i].readAsText(
          function(str)
          {
            console.log("The file content " + str);
          },
          function(e)
          {
            console.log("Error " + e.message);
          },
          "UTF-8");
    }
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***copyTo***

Copies (and overwrites if possible and specified) a file or a directory from a specified location to another specified location.

**Deprecated.** Since 5.0

```
void copyTo(DOMString originFilePath, DOMString destinationFilePath, boolean overwrite, optional SuccessCallback? onsuccess,
            optional ErrorCallback? onerror);
```

**Since:** 1.0

The copy of the file or directory identified by the *originFilePath* parameter must be created in the path passed in the *destinationFilePath* parameter.

The file or directory to copy must be under the Directory from which the method is invoked, otherwise the operation must not be performed.

If the copy is performed successfully, the onsuccess() method is invoked.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- NotFoundError - If the *originFilePath* does not correspond to a valid file or *destinationPath* is not a valid path.
- IOError - If the file in which the copyTo() method is invoked is a file (and not a directory), *originFilePath* corresponds to a file or directory in use by another process, *overwrite* parameter is false and *destinationFilePath* corresponds to an existing file or directory.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **originFilePath**: Origin full virtual file or directory path and it must be under the current directory.
- **destinationFilePath**: New full virtual file path or directory path.
- **overwrite**: Attribute to determine whether overwriting is allowed or not

  If set to true, it enforces overwriting an existing file.
- **onsuccess** *[optional]* *[nullable]*: Callback method to be invoked when the file has been copied.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    if (files[i].isDirectory == false)
    {
      documentsDir.copyTo(files[i].fullPath, "images/backup/" + files[i].name, false, function()
      {
        console.log("File copied");
      });
    }
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***moveTo***

Moves (and overwrites if possible and specified) a file or a directory from a specified location to another. This operation is different from instantiating copyTo() and then deleting the original file, as on certain platforms, this operation does not require extra disk space.

**Deprecated.** Since 5.0

```
void moveTo(DOMString originFilePath, DOMString destinationFilePath, boolean overwrite, optional SuccessCallback? onsuccess,
            optional ErrorCallback? onerror);
```

**Since:** 1.0

The file or directory identified by the *originFilePath* parameter is moved to the path passed in the *destinationFilePath* parameter.

The file to move must be under the directory from which the method is invoked, else the operation can not be performed.

If the file or directory is moved successfully, the onsuccess() method is invoked.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- NotFoundError - If *originFilePath* does not correspond to a valid file or *destinationPath* is not a valid path.
- IOError - If the *File* in which the moveTo() method is invoked is a file (not a directory), *originFilePath* corresponds to a file or directory in use by another process, overwrite parameter is false and *destinationFilePath* corresponds to an existing file or directory.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **originFilePath**: Origin full virtual file or directory path and it must be under the current directory.
- **destinationFilePath**: New full virtual file path or directory path.
- **overwrite**: Flag indicating whether to overwrite an existing file.

  When set to true, the files can be overwritten.
- **onsuccess** *[optional]* *[nullable]*: Callback method to be invoked when the file has been moved.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    if (files[i].isDirectory == false)
    {
      documentsDir.moveTo(
          files[i].fullPath, "images/newFolder/" + files[i].name, false, function()
          {
            console.log("File moved");
          });
    }
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred during listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***createDirectory***

Creates a new directory.

**Deprecated.** Since 5.0

```
File createDirectory(DOMString dirPath);
```

**Since:** 1.0

A new directory will be created relative to the current directory that this operation is performed on. The implementation will attempt to create all necessary sub-directories specified in the dirPath, as well. The use of "." or ".." in path components is not supported.

This operation can only be performed on file handles that represent directories (that is, *isDirectory* == true).

If the directory is successfully created, it will be returned.

In case the directory cannot be created, an error must be thrown with the appropriate error type.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **dirPath**: Relative directory path and it only contains characters supported by the underlying filesystem.

**Return value:**

- **File**: File handle of the new directory. The new *File* object has "rw" access rights, as it inherits this from the *File* object on which the createDirectory() method is called.

**Exceptions:**

- WebAPIException
  - with error type IOError, if the dirPath already exists, if the file in which the createDirectory() method is invoked is a file (and not a directory).
  - with error type InvalidValuesError, if the dirPath does not contain a valid path.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type UnknownError, if any other error occurs.

**Code example:**

```
var dir;  /* Directory object obtained from filesystem API. */
var newDir = dir.createDirectory("newDir");
var anotherNewDir = dir.createDirectory("newDir1/subNewDir1");
```

***createFile***

Creates a empty new file in a specified location that is relative to the directory indicated by current *File* object's *path* attribute.

**Deprecated.** Since 5.0

```
File createFile(DOMString relativeFilePath);
```

**Since:** 1.0

The use of "." or ".." in path components is not supported. This operation can only be performed on file handlers that represent a directory (that is, *isDirectory* == true).

If the file is successfully created, a file handle must be returned by this method.

In case the file cannot be created, an error must be thrown with the appropriate error type.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **relativeFilePath**: New file path and it should only contain characters supported by the underlying filesystem.

**Return value:**

- **File**: File handle for the new empty file. The new *File* object has "rw" access rights, as it inherits this from the *File* object on which the createFile() method is called.

**Exceptions:**

- WebAPIException
  - with error type IOError, if relativeFilePath already exists, if the *File* in which the createFile() method is invoked is a file (not a directory).
  - with error type InvalidValuesError, if relativeFilePath contains an invalid value.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).
  - with error type UnknownError, if any other error occurs.

**Code example:**

```
var newFile = dir.createFile("newFilePath");
```

***resolve***

Resolves an existing file or directory relative to the current directory this operation is performed on and returns a file handle for it.

**Deprecated.** Since 5.0

```
File resolve(DOMString filePath);
```

**Since:** 1.0

The *filePath* is not allowed to contain the "." or ".." directory entries inside its value.

The encoding of file paths is [UTF-8](http://www.ietf.org/rfc/rfc2279.txt).

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **filePath**: Relative file path or file URI to resolve.

**Return value:**

- **File**: File handle of the file. The new *File* object inherits its access rights from the *File* object on which this resolve() method is called.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type InvalidValuesError, if the file path contains an invalid value.
  - with error type IOError, if the method is executed in a *File* object that does not represent a directory (that is, *isDirectory* attribute is false).
  - with error type NotFoundError, if a file does not exist for the passed file path.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).
  - with error type UnknownError, if any other error occurs.

**Code example:**

```
var file;
/* Resolves helloWorld.doc file that is located in the */
/* documents root location. */
tizen.filesystem.resolve("documents",
    function(dir)
    {
      file = dir.resolve("helloWorld.doc");
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***deleteDirectory***

Deletes a specified directory and directory tree if specified.

**Deprecated.** Since 5.0

```
void deleteDirectory(DOMString directoryPath, boolean recursive, optional SuccessCallback? onsuccess,
                     optional ErrorCallback? onerror);
```

**Since:** 1.0

This method attempts to asynchronously delete a directory or directory tree under the current directory.

If the *recursive* parameter is set to true, all the directories and files under the specified directory must be deleted. If the *recursive* parameter is set to false, the directory is only deleted if it is empty, otherwise an IOError error type will be passed in onerror().

If the deletion is performed successfully, the onsuccess() is invoked.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- NotFoundError -If the passed directory does not correspond to a valid directory.
- IOError - If the *File* in which the delete method is invoked is a file (and not a directory), the directory is in use by another process or the directory is not empty and *recursive* argument is false.
  This code is also used if a recursive deletion partially fails and any data deleted so far cannot be recovered. This may occur due to the lack of filesystem permissions or if any directories or files are already opened by other processes.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **directoryPath**: Full virtual path to the directory to delete (must be under the current one).
- **recursive**: Flag indicating whether the deletion is recursive or not
  When set to true recursive deletion is allowed. Also, this function deletes all data in all subdirectories and so needs to be used with caution.
- **onsuccess** *[optional]* *[nullable]*: Callback method to be invoked when a directory is successfully deleted.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    if (files[i].isDirectory)
    {
      documentsDir.deleteDirectory(files[i].fullPath, false,
          function()
          {
            console.log("Directory Deleted");
          },
          function(e)
          {
            console.log("Error " + e.message);
          });
    }
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

***deleteFile***

Deletes a specified file.
This function attempts to asynchronously delete a file under the current directory.

**Deprecated.** Since 5.0

```
void deleteFile(DOMString filePath, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror);
```

**Since:** 1.0

If the deletion is performed successfully, the onsuccess() is invoked.

The ErrorCallback is launched with these error types:

- InvalidValuesError - If any of the input parameters contains an invalid value.
- NotFoundError - If the file does not correspond to a valid file.
- IOError - If the file in which the delete() method is invoked is a file (not a directory), the file is in use by another process, or there is no permission in the file system.
- UnknownError - If any other error occurs.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **filePath**: Full virtual path to the file to delete (must be under the current directory).
- **onsuccess** *[optional]* *[nullable]*: Callback method to be invoked when the file is successfully deleted.
- **onerror** *[optional]* *[nullable]*: Callback method to be invoked when an error has occurred.

**Exceptions:**

- WebAPIException
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method or the application does not have privilege to access the storage. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var documentsDir;
function onsuccess(files)
{
  for (var i = 0; i < files.length; i++)
  {
    if (!files[i].isDirectory)
    {
      documentsDir.deleteFile(files[i].fullPath,
          function()
          {
            console.log("File Deleted");
          },
          function(e)
          {
            console.log("Error " + e.message);
          });
    }
  }
}

function onerror(error)
{
  console.log(
      "The error " + error.message + " occurred when listing the files in the selected folder");
}

tizen.filesystem.resolve("documents",
    function(dir)
    {
      documentsDir = dir;
      dir.listFiles(onsuccess, onerror);
    },
    function(e)
    {
      console.log("Error " + e.message);
    },
    "rw");
```

### 2.6. FileFilter

The dictionary that defines attributes to filter the items returned by the [listDirectory()](#FileSystemManager::listDirectory) method (or deprecated [listFiles()](#File::listFiles)).

```
dictionary FileFilter {
  DOMString name;
  boolean isFile;
  boolean isDirectory;
  Date startModified;
  Date endModified;
  Date startCreated;
  Date endCreated;
};
```

**Since:** 1.0

When this dictionary is passed to a method, the result-set of the method will only contain file item entries that match the attribute values of the filter.

A file item only matches the *FileFilter* object if all of the defined filter's attribute values match all of the file item's attributes (only matching values other than undefined or null). This is similar to a SQL's "AND" operation.

An attribute of the file entry matches the *FileFilter* attribute value in accordance with the following rules:

- For *FileFilter* attributes of type DOMString, an entry matches this value only if its corresponding attribute is an exact match. If the filter contains U+0025 "PERCENT SIGN" it is interpreted as a wildcard character and "%" matches any string of any length, including no length. If wildcards are used, the behavior is similar to the LIKE condition in SQL. To specify that a "PERCENT SIGN" character is to be considered literally instead of interpreting it as a wildcard, developers can escape it with the backslash character (). Please, remember that the backslash character has to be escaped itself, to not to be removed from the string - proper escaping of the "PERCENT SIGN" in JavaScript string requires preceding it with double backslash ("%"). The matching is not case sensitive, such as "FOO" matches a "foo" or an "f%" filter.
- For File entry attributes of type Date, attributes start and end are included to allow filtering of File entries between two supplied dates. If either or both of these attributes are specified, the following rules apply:
  A) If both start and end dates are specified (that is, other than null), a File entry matches the filter if its corresponding attribute is the same as either start or end or between the two supplied dates (that is, after start and before end).
  B) If only the start attribute contains a value (other than null), a File entry matches the filter if its corresponding attribute is later than or equal to the start one.
  C) If only the end date contains a value (other than null), a file matches the filter if its corresponding attribute is earlier than or equal to the end date.

#### Dictionary members

**DOMString name**

The File name attribute filter.

Files that have a name that corresponds with this attribute (either exactly or with the specified wildcards) match this filtering criteria.

**Since:** 1.0

**boolean isFile**

If true match only files. If false do not match files. May be undefined.

**Since:** 5.0

**boolean isDirectory**

If true match only directories, If false do not match directories. May be undefined.

**Since:** 5.0

**Date startModified**

The File modified attribute filter.

Files with modified date later than this attribute or equal to it match the filtering criteria.

**Since:** 1.0

**Date endModified**

The File modified attribute filter.

Files with modified date earlier than this attribute or equal to it match the filtering criteria.

**Since:** 1.0

**Date startCreated**

The File created attribute filter.

Files with created date later than this attribute or equal to it match the filtering criteria.

**Since:** 1.0

**Date endCreated**

The File created attribute filter.

Files with created date earlier than this attribute or equal to it match the filtering criteria.

**Since:** 1.0

### 2.7. FileStream

The FileStream interface represents a handle to a File opened for read and/or write operations. Read and write operations are performed relative to a position attribute, which is a pointer that represents the current position in the file.

**Deprecated.** Since 5.0

```
[NoInterfaceObject] interface FileStream {
    readonly attribute boolean eof;
    attribute long position;
    readonly attribute long bytesAvailable;
    void close();
    DOMString read(long charCount) raises(WebAPIException);
    octet[] readBytes(long byteCount) raises(WebAPIException);
    DOMString readBase64(long byteCount) raises(WebAPIException);
    void write(DOMString stringData) raises(WebAPIException);
    void writeBytes(octet[] byteData) raises(WebAPIException);
    void writeBase64(DOMString base64Data) raises(WebAPIException);
  };
```

**Since:** 1.0

A series of read/write methods are available that permit both binary and text to be processed.

Once a file stream is closed, any operation attempt made on this stream results in a standard JavaScript error.

The read/write operations in this interface do not throw any security exceptions as the access rights are expected to be granted through the initial resolve() method or through the openStream() method of the *File* interface. Therefore, all actions performed on a successfully resolved File and FileStream are expected to succeed. This avoids successive asynchronous calls and may potentially increase application for a user.

#### Attributes

- readonly  boolean eof

  The flag indicating whether the current file pointer is at the end of the file.

  **Deprecated.** Since 5.0

  If set to true, this attribute indicates that the file pointer is at the end of the file.

  If set to false, this attribute indicates that the file pointer is not at the end of the file and so it is anywhere within the file.

  **Since:** 1.0

  **Code example:**

  ```
  if (stream.eof)
  {
    /* File has been read completely. */
  }
  ```

- long position

  The flag indicating the stream position for reads/writes.

  **Deprecated.** Since 5.0

  The stream position is an offset of bytes from the start of the file stream. When invoking an operation that reads or writes from the stream, the operation will take place from the byte defined by this *position* attribute. If the read or write operation is successful, the position of the stream is advanced by the number of bytes read or written. If the read/write operation is not successful, the position of the stream is unchanged.

  **Since:** 1.0

  **Code example:**

  ```
  console.log(stream.position);  /* Displays current stream position. */
  /* Alters current stream position to the begin of the file, */
  /* like seek() in C. */
  stream.position = 0;
  ```
- readonly  long bytesAvailable

  The number of bytes that are available for reading from the stream.

  **Deprecated.** Since 5.0

  The number of bytes available for reading is the maximum amount of bytes that can be read in the next read operation. It corresponds to the number of bytes available after the file pointer denoted by the *position* attribute.

  -1 if EOF is true.

  **Since:** 1.0

  **Code example:**

  ```
  console.log(stream.bytesAvailable);  /* Displays the available bytes to be read. */
  ```

#### Methods

***close***

Closes this FileStream.

**Deprecated.** Since 5.0

```
void close();
```

**Since:** 1.0

Flushes any pending buffered writes and closes the File. Always succeeds. Note that pending writes might not succeed.

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Code example:**

```
stream.close();  /* Closes this stream, no subsequent access to stream allowed. */
```

***read***

Reads the specified number of characters from the position of the file pointer in a FileStream and returns the characters as a string. The resulting string length might be shorter than *charCount* if EOF is true.

**Deprecated.** Since 5.0

```
DOMString read(long charCount);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **charCount**: Number of characters being read.

**Return value:**

- **DOMString**: Array of read characters as a string.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a read error occurs, such as the bytes in the stream cannot be decoded with the encoding in use.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var text = stream.read(file.fileSize);
stream.close();
```

***readBytes***

Reads the specified number of bytes from a FileStream.

**Deprecated.** Since 5.0

```
octet[] readBytes(long byteCount);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **byteCount**: Number of bytes to read.

**Return value:**

- **octet[]**: Result of read bytes as a byte (or number) array.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a read error occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
/* Reads up to 256 bytes from the stream. */
var raw = stream.readBytes(256);
for (var i = 0; i < raw.length; i++)
{
  /* raw[i] contains the i-th byte of the current data chunk. */
}
```

***readBase64***

Reads the specified number of bytes from this FileStream, encoding the result in base64.

**Deprecated.** Since 5.0

```
DOMString readBase64(long byteCount);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.read

**Parameters:**

- **byteCount**: Number of bytes to read.

**Return value:**

- **DOMString**: Array of read characters as base64 encoding string.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a read error occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type InvalidValuesError, if any of the input parameters contains an invalid value.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
/* Reads up to 256 bytes from the stream. */
var base64 = stream.readBase64(256);
```

***write***

Writes the specified DOMString to a FileStream.

**Deprecated.** Since 5.0

```
void write(DOMString stringData);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **stringData**: Actual string to write.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a write error occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var text = "Hello world";
stream.write(text);
```

***writeBytes***

Writes the specified bytes to this FileStream.

**Deprecated.** Since 5.0

```
void writeBytes(octet[] byteData);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **byteData**: Byte data array being written.

**Exceptions:**

- WebAPIException
  - with error type IOError, if a write error occurs.
  - with error type TypeMismatchError, if the input parameter is not compatible with the expected type for that parameter.
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var bytes = input.readBytes(256);
/* Writes the bytes read from input to output. */
output.writeBytes(bytes);
```

***writeBase64***

Writes the result to this FileStream after converting the specified base64 DOMString to bytes.

**Deprecated.** Since 5.0

```
void writeBase64(DOMString base64Data);
```

**Since:** 1.0

**Privilege level:** public

**Privilege:** http://tizen.org/privilege/filesystem.write

**Parameters:**

- **base64Data**: The base64 data to written.

**Exceptions:**

- WebAPIException
  - with error type IOError, if an error occurs during writeBase64.
  - with error type InvalidValuesError, if the input parameter contains an invalid value (e.g. the base64Data input parameter is not a valid Base64 sequence).
  - with error type SecurityError, if the application does not have the privilege to call this method. For more information, see [Storage privileges](#StorageRemark).

**Code example:**

```
var base64 = input.readBase64(256);
/* Writes the base64 data read from input to output. */
output.writeBase64(base64);
```

### 2.8. FileSuccessCallback

The FileSuccessCallback interface defines file system success callback with a *File* object as input argument.

**Deprecated.** Since 5.0

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileSuccessCallback {
  void onsuccess(File file);
};
```

**Since:** 1.0

It is used in asynchronous operations, such as FileSystemManager.resolve(), copying, moving and deleting files.

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

**Deprecated.** Since 5.0

```
void onsuccess(File file);
```

**Since:** 1.0

**Parameters:**

- **file**: File resulting from the asynchronous call.

### 2.9. FileSystemStorageArraySuccessCallback

The FileSystemStorageArraySuccessCallback callback interface specifies a success callback with an array of FileSystemStorage objects as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileSystemStorageArraySuccessCallback {
  void onsuccess(FileSystemStorage[] storages);
};
```

**Since:** 1.0

It is used in asynchronous operations, such as FileSystemManager.listStorages().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(FileSystemStorage[] storages);
```

**Since:** 1.0

**Parameters:**

- **storages**: List of available storage devices.

### 2.10. FileSystemStorageSuccessCallback

The FileSystemStorageSuccessCallback callback interface specifies a success callback with a *FileSystemStorage* object as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileSystemStorageSuccessCallback {
  void onsuccess(FileSystemStorage storage);
};
```

**Since:** 1.0

It is used in asynchronous operations, such as FileSystemManager.getStorage() and FileSystemManager.addStorageStateChangeListener().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(FileSystemStorage storage);
```

**Since:** 1.0

**Parameters:**

- **storage**: Storage device structure.

### 2.11. PathSuccessCallback

The PathSuccessCallback callback interface specifies a success callback with a *Path* value as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface PathSuccessCallback {
  void onsuccess(Path path);
};
```

**Since:** 5.0

It is used in asynchronous operations of the *FileSystemManager* interface.

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(Path path);
```

**Since:** 5.0

**Parameters:**

- **path**: Path to created or changed resource on the filesystem. In case of deletion, path to parent of the deleted resource is given.

### 2.12. SeekSuccessCallback

The SeekSuccessCallback callback interface specifies a success callback with a *long long* value as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface SeekSuccessCallback {
  void onsuccess(long long position);
};
```

**Since:** 5.0

It is used in asynchronous operation FileHandle.seekNonBlocking().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(long long position);
```

**Since:** 5.0

**Parameters:**

- **position**: File position indicator.

### 2.13. ReadStringSuccessCallback

The ReadStringSuccessCallback callback interface specifies a success callback with a *DOMString* value as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface ReadStringSuccessCallback {
  void onsuccess(DOMString string);
};
```

**Since:** 5.0

It is used in asynchronous operation FileHandle.readStringNonBlocking().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(DOMString string);
```

**Since:** 5.0

**Parameters:**

- **string**: String with data read from file.

### 2.14. WriteStringSuccessCallback

The WriteStringSuccessCallback callback interface specifies a success callback with a *long long* value as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface WriteStringSuccessCallback {
  void onsuccess(long long bytesCount);
};
```

**Since:** 5.0

It is used in asynchronous operation FileHandle.writeStringNonBlocking().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(long long bytesCount);
```

**Since:** 5.0

**Parameters:**

- **bytesCount**: Number of bytes written (can be more than inputString length for multibyte encodings and will never be less).

### 2.15. ReadBlobSuccessCallback

The ReadBlobSuccessCallback callback interface specifies a success callback with a *Blob* object as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface ReadBlobSuccessCallback {
  void onsuccess(Blob blob);
};
```

**Since:** 5.0

It is used in asynchronous operation FileHandle.readBlobNonBlocking().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(Blob blob);
```

**Since:** 5.0

**Parameters:**

- **blob**: Blob object with file content.

### 2.16. ReadDataSuccessCallback

The ReadDataSuccessCallback callback interface specifies a success callback with a *Uint8Array* value as input argument.

```
[Callback=FunctionOnly, NoInterfaceObject] interface ReadDataSuccessCallback {
  void onsuccess(Uint8Array data);
};
```

**Since:** 5.0

It is used in asynchronous operation FileHandle.readDataNonBlocking().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(Uint8Array data);
```

**Since:** 5.0

**Parameters:**

- **data**: A TypedArray with file content.

### 2.17. FileStringSuccessCallback

The FileStringSuccessCallback callback interface specifies a success callback with a DOMString object as input argument.

**Deprecated.** Since 5.0

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileStringSuccessCallback {
  void onsuccess(DOMString fileStr);
};
```

**Since:** 1.0

It is used in asynchronous operation File.readAsText().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

**Deprecated.** Since 5.0

```
void onsuccess(DOMString fileStr);
```

**Since:** 1.0

**Parameters:**

- **fileStr**: File represented as a DOMString resulting from the asynchronous call.

### 2.18. FileStreamSuccessCallback

The FileStreamSuccessCallback interface specifies a success callback with a *FileStream* object as input argument.

**Deprecated.** Since 5.0

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileStreamSuccessCallback {
  void onsuccess(FileStream filestream);
};
```

**Since:** 1.0

It is used in asynchronous operation File.openStream().

#### Methods

***onsuccess***

Called when the File.openStream asynchronous call completes successfully.

**Deprecated.** Since 5.0

```
void onsuccess(FileStream filestream);
```

**Since:** 1.0

**Parameters:**

- **filestream**: Filestream to access file content.

### 2.19. ListDirectorySuccessCallback

The ListDirectorySuccessCallback interface defines success callback for listing methods.

```
[Callback=FunctionOnly, NoInterfaceObject] interface ListDirectorySuccessCallback {
  void onsuccess(DOMString[] names, Path path);
};
```

**Since:** 5.0

This callback interface specifies a success callback with a function taking an array of strings as input argument. It is used in asynchronous operation FileSystemManager.listDirectory().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

```
void onsuccess(DOMString[] names, Path path);
```

**Since:** 5.0

**Parameters:**

- **names**: File or directory names resulting from the asynchronous call.
- **path**: Path to listed directory.

### 2.20. FileArraySuccessCallback

The FileArraySuccessCallback interface defines file system specific success callback for listing methods.

**Deprecated.** Since 5.0

```
[Callback=FunctionOnly, NoInterfaceObject] interface FileArraySuccessCallback {
  void onsuccess(File[] files);
};
```

**Since:** 1.0

This callback interface specifies a success callback with a function taking an array of *File* objects as input argument. It is used in asynchronous methods, such as File.listFiles().

#### Methods

***onsuccess***

Called when the asynchronous call completes successfully.

**Deprecated.** Since 5.0

```
void onsuccess(File[] files);
```

**Since:** 1.0

**Parameters:**

- **files**: Files resulting from the asynchronous call.

## 3. Full WebIDL

```
module Filesystem {
  typedef DOMString Path;
  typedef Blob Blob;
  enum FileMode { "a", "r", "rw", "rwo", "w" };
  enum FileSystemStorageType { "INTERNAL", "EXTERNAL" };
  enum FileSystemStorageState { "MOUNTED", "REMOVED", "UNMOUNTABLE" };
  enum BaseSeekPosition { "BEGIN", "CURRENT", "END" };
  dictionary FileFilter {
    DOMString name;
    boolean isFile;
    boolean isDirectory;
    Date startModified;
    Date endModified;
    Date startCreated;
    Date endCreated;
  };
  Tizen implements FileSystemManagerObject;
  [NoInterfaceObject] interface FileSystemManagerObject {
    readonly attribute FileSystemManager filesystem;
  };
  [NoInterfaceObject] interface FileSystemManager {
    readonly attribute long maxNameLength;
    readonly attribute long maxPathLength;
    FileHandle openFile(Path path, FileMode openMode, optional boolean makeParents) raises(WebAPIException);
    void createDirectory(Path path, optional boolean makeParents, optional PathSuccessCallback? successCallback,
                         optional ErrorCallback? errorCallback) raises(WebAPIException);
    void deleteFile(Path path, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback)
                    raises(WebAPIException);
    void deleteDirectory(Path path, optional boolean recursive, optional PathSuccessCallback? successCallback,
                         optional ErrorCallback? errorCallback) raises(WebAPIException);
    void copyFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
                  optional ErrorCallback? errorCallback) raises(WebAPIException);
    void copyDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                       optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback) raises(WebAPIException);
    void moveFile(Path sourcePath, Path destinationPath, optional boolean overwrite, optional PathSuccessCallback? successCallback,
                  optional ErrorCallback? errorCallback) raises(WebAPIException);
    void moveDirectory(Path sourcePath, Path destinationPath, optional boolean overwrite,
                       optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback) raises(WebAPIException);
    void rename(Path path, DOMString newName, optional PathSuccessCallback? successCallback, optional ErrorCallback? errorCallback)
                raises(WebAPIException);
    void listDirectory(Path path, ListDirectorySuccessCallback successCallback, optional ErrorCallback? errorCallback,
                       optional FileFilter? filter) raises(WebAPIException);
    DOMString toURI(Path path) raises(WebAPIException);
    boolean isFile(Path path) raises(WebAPIException);
    boolean isDirectory(Path path) raises(WebAPIException);
    boolean pathExists(Path path) raises(WebAPIException);
    DOMString getDirName(DOMString path);
    void getStorage(DOMString label, FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror)
                    raises(WebAPIException);
    void listStorages(FileSystemStorageArraySuccessCallback onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    long addStorageStateChangeListener(FileSystemStorageSuccessCallback onsuccess, optional ErrorCallback? onerror)
                                       raises(WebAPIException);
    void removeStorageStateChangeListener(long watchId) raises(WebAPIException);
  };

  [NoInterfaceObject] interface FileSystemStorage {
    readonly attribute DOMString label;

    readonly attribute FileSystemStorageType type;

    readonly attribute FileSystemStorageState state;
  };
  [NoInterfaceObject] interface FileHandle {
    readonly attribute Path path;
    long long seek(long long offset, optional BaseSeekPosition whence) raises(WebAPIException);
    void seekNonBlocking(long long offset, optional SeekSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                         optional BaseSeekPosition whence) raises(WebAPIException);
    DOMString readString(optional long long? count, optional DOMString inputEncoding) raises(WebAPIException);
    void readStringNonBlocking(optional ReadStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                               optional long long count, optional DOMString inputEncoding) raises(WebAPIException);
    long long writeString(DOMString inputString, optional DOMString outputEncoding) raises(WebAPIException);
    void writeStringNonBlocking(DOMString inputString, optional WriteStringSuccessCallback? onsuccess, optional ErrorCallback? onerror,
                                optional DOMString outputEncoding) raises(WebAPIException);
    Blob readBlob(optional long long size) raises(WebAPIException);
    void readBlobNonBlocking(optional ReadBlobSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size)
                             raises(WebAPIException);
    void writeBlob(Blob blob) raises(WebAPIException);
    void writeBlobNonBlocking(Blob blob, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    Uint8Array readData(optional long long size) raises(WebAPIException);
    void readDataNonBlocking(optional ReadDataSuccessCallback? onsuccess, optional ErrorCallback? onerror, optional long long? size)
                             raises(WebAPIException);
    void writeData(Uint8Array data) raises(WebAPIException);
    void writeDataNonBlocking(Uint8Array data, optional SuccessCallback? onsuccess, optional ErrorCallback? onerror)
                              raises(WebAPIException);
    void flush() raises(WebAPIException);
    void flushNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    void sync() raises(WebAPIException);
    void syncNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
    void close() raises(WebAPIException);
    void closeNonBlocking(optional SuccessCallback? onsuccess, optional ErrorCallback? onerror) raises(WebAPIException);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface FileSystemStorageArraySuccessCallback {
    void onsuccess(FileSystemStorage[] storages);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface FileSystemStorageSuccessCallback {
    void onsuccess(FileSystemStorage storage);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface PathSuccessCallback {
    void onsuccess(Path path);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface SeekSuccessCallback {
    void onsuccess(long long position);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface ReadStringSuccessCallback {
    void onsuccess(DOMString string);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface WriteStringSuccessCallback {
    void onsuccess(long long bytesCount);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface ReadBlobSuccessCallback {
    void onsuccess(Blob blob);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface ReadDataSuccessCallback {
    void onsuccess(Uint8Array data);
  };
  [Callback=FunctionOnly, NoInterfaceObject] interface ListDirectorySuccessCallback {
    void onsuccess(DOMString[] names, Path path);
  };
};
```

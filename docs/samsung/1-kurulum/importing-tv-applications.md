---
kaynak: https://developer.samsung.com/smarttv/develop/getting-started/creating-tv-applications/importing-tv-applications.html
indirilme: 2026-12-26
---

# Importing Web Applications

This topic describes how to import existing projects to the Tizen Studio.

You can import existing Tizen projects to Tizen Studio by selecting the root directory or loading an archive file.

To import an existing project:

1. In the Tizen Studio menu, go to "File > Import". The "Import Wizard" opens.
2. Select "Tizen > Tizen Project" as the import source, and click "Next".

   ![Figure 1. Select import source](../gorseller/ebe887-import_002.png)
3. Select whether to import from a root directory or archive file, and click "Browse".

   ![Figure 2. Import from directory or file](../gorseller/562bae-import_browse.png)
4. Select the root directory of your application project, or select the ".wgt" archive file, and click "OK".

   ![Figure 3. Select root directory](../gorseller/964c3b-import_004.png)
5. Click "Next". The names of the Tizen projects in the selected folder or archive appear in the "Project list" table.
6. Define the profile and version for the projects you want to import.

   ![Figure 4. Select profile and version](../gorseller/48ee65-import_006.png)

   **Note**: If a "Not installed profile" or "Not installed version" message appears next to a TV application project that you want to import, select a Tizen TV profile ("tv-samsung") and version ("5.0") from the "Profile" and "Version" drop-down menus for the project.

![Figure 5. Not installed version message](../gorseller/8ee467-not_installed_version.png)

Selecting the Tizen TV 5.0 profile does not change the value of `required_version` in the application's "config.xml" file. If you want to change `required_version`, you can change it later using the Tizen Configuration Editor. If you want your application to be compatible with all Samsung Smart TVs released since 2015, `required_version` must be set to "2.3".

![Figure 6. Required version in the Tizen Configuration Editor](../gorseller/9dc629-reqver_01.png)

![Figure 7. Required version in "config.xml"](../gorseller/8ebdf1-reqver_02.png)

7. Select the check boxes for the projects you want to import, and click "Finish".

   ![Figure 8. Finish import](../gorseller/c10035-ext03_n.png)

   The selected projects are imported to your workspace.

   ![Figure 9. Imported projects](../gorseller/f59030-ext04_n.png)

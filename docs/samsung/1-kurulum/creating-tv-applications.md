---
kaynak: https://developer.samsung.com/smarttv/develop/getting-started/creating-tv-applications.html
indirilme: 2026-12-26
---

# Creating Web Applications

This topic describes how to create a new Tizen project in the Tizen Studio.

You can create a new Tizen project using the provided templates and samples, and the available configuration settings.

To create a new Web project, use the Tizen Project Wizard, which is a Tizen Studio tool. If you have an existing Tizen project you want to update, [you can import it](importing-tv-applications.md) to your current Tizen Studio.

The Tizen Studio provides various project templates and samples that make it easier for you to start coding your application. When you create a new project, you can select a specific template, which the Tizen Project Wizard uses to automatically create basic functionalities for the application. The default project files and folders are also created.

In the Tizen Project Wizard, you can select a profile and version, application type, and template or sample to create the project. In addition, you can set basic project properties, such as the project name, location, and working sets.

To create a new Web application:

1. To launch the Tizen Project Wizard, use one of the following:

   - In the Tizen Studio menu, select "File > New > Tizen Project".
   - In the Tizen Studio toolbar, click "New" (![](../gorseller/a6ba52-project_wizard_icon_new.png)).
   - Right-click in the "Project Explorer" view, and select "New > Tizen Project".
   - If there is no project in the workspace, click "Create new project" (![](../gorseller/a6ba52-project_wizard_icon_new.png)) in the "Project Explorer" view.
2. In the "Tizen Project Wizard", select the project type and click "Next".

   ![Figure 1. Select project type](../gorseller/6c8244-createprojecttype.png)

   The "Template" option provides a list of templates with a basic structure where you can start the Web application project:

   - **Basic Project**: Template project for a simple Tizen application that you can launch. The "main.js" file in this template includes a keycode handling template for handling remote controller keys. This template is recommended as a general-purpose template.
   - **Caph3.0-Empty Template for AngularJS/jQuery**: Template projects based on CAPH 3.0. CAPH is a Web UI framework for Smart TV that lets you develop high-performance Web applications easily and quickly. For more information, see [CAPH](https://developer.samsung.com/SmartTV/develop/extension-libraries/caph-30.html?device=tv).

     **Note**: CAPH is supported only for Smart TVs, not for hospitality displays nor signage displays.
   - **Empty**: Template project containing an empty "main.js" file, basic "icon.png" and "config.xml" files, and an empty "index.html" file. This template is recommended when you want to develop an application from scratch.
   - **jQuery Navigation**: Template project for developing applications based on jQuery Mobile.

The "Sample" option provides a list of sample applications demonstrating various examples of API usage and UI design.

3. Select the profile ("Custom") and version from the drop-down list and click "Next". The available versions depend on the platform version you have installed and are using to develop the application.

   ![Figure 2. Select profile and version](../gorseller/7b5b16-template_01.png)
4. Select the "Web Application" application type and click "Next".

   ![Figure 3. Select application type](../gorseller/a3b2b6-template_02.png)
5. Select a template or sample, and click "Next".

   The Tizen Project Wizard creates the project based on the selected template or sample.

   ![Figure 4. Select template](../gorseller/cdc19a-template_03.png)
6. Define the project properties and click "Finish".

   You can enter the project name and the unique package ID. You can also select the location and working sets by clicking "More properties".

   **Note**: The Tizen API names cannot be used as project names. The project name is case-insensitive and is restricted to the following regular expression: [a-zA-Z][a-zA-Z0-9-]{2,49}.

   ![Figure 5. Define project properties](../gorseller/9d234e-template_04.png)

   The options you can set are listed in the following table.

| Property | Description |
| --- | --- |
| Project name | A name for the project to be created. |
| Use default location | If you check this option, the project is created in the `$<workspace_location>/<project_name>` directory. |
| Location | Manually select the location of the project.<br>If you check the "Use default location" checkbox, this option is disabled. |
| Working sets | If you want to include the project in a specific working set, select a [working set](http://help.eclipse.org/mars/index.jsp?topic=%2Forg.eclipse.platform.doc.user%2Fconcepts%2Fcworkset.htm). |

   Table 1. Project properties
7. Configure the application.

   All application configuration settings are made inside the "config.xml" file. It contains information about the application, such as required device features and platform version, application icons, application ID and package name.

   For more information on configuring the application, see [Configuring Web Applications](../5-uygulama-gelistirme/configuring-tv-applications.md).

   ![Figure 6. Configuration file](../gorseller/e053a7-config_file.png)

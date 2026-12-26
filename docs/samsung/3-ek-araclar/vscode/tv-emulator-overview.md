---
kaynak: https://developer.samsung.com/smarttv/develop/tools/additional-tools/vscode/tv-emulator-overview.html
indirilme: 2026-12-26
---

# TV Emulator

The TV emulator is a tool that provides an environment similar to a real device, for testing purposes. If you do not have the real device, you can test on a virtual device with similar features.

The TV emulator is a virtual machine that closely resembles a real TV software stack. It reduces the inconvenience of testing the application on a real device, by providing an environment similar to a real device. The emulator provides the actual hardware similar to real device controls, and you can check the application features, such as data processing and user scenarios. The emulator is based on the open source [QEMU project](http://www.qemu.org/).

**Note**: The emulator is slower than a real TV.
For more information on the differences between the TV emulator and real TVs, see [Emulator Limitations](../../2-sdk-kullanimi/tv-emulator/emulator-limitations.md).

## Creating Emulator Instances

To create an emulator instance:

1. Open the Tizen VS Code Extension activity bar.
2. Under **Actions**, Click "**Create Emulator**".
   ![Figure 1. Create emulator instance](../../gorseller/d7c805-04-tv-emulator-overview-01.png)
3. Select the "TV" device image.
   ![Figure 2. Create emulator instance](../../gorseller/58421b-04-tv-emulator-overview-02.png)
4. Select a template for a TV.
   ![Figure 3. Select device template](../../gorseller/50e787-04-tv-emulator-overview-06.png)
5. Check the configuration settings, and click "Finish".

   - In the "**General**" tab, make sure that the amount of RAM is 1024 MB or greater. The emulator can be unstable with less than 1024 MB of RAM.
     ![Figure 4. Emulator Configuration](../../gorseller/750647-04-tv-emulator-overview-04.png)
   - In the "**HW Support**" tab, make sure that "**CPU VT**" and "GPU" are switched on. If either value is "OFF", the emulator instance cannot be launched.
     ![Figure 5. Hardware acceleration](../../gorseller/6e1493-04-tv-emulator-overview-05.png)

     **Note**: If there is a warning message next to "CPU VT", install [Intel® HAXM](https://software.intel.com/en-us/android/articles/intel-hardware-accelerated-execution-manager).
6. Click "Create Emulator".
   ![Figure 6. Finish emulator instance creation](../../gorseller/50e787-04-tv-emulator-overview-06.png)

## Launching Applications in the Emulator

To launch an application in an emulator instance:

1. Launch the emulator instance.
   Select the instance from the Emulator Manager list (located under Tizen tab alongside the Terminal), and click "Start".
   ![Figure 7. Launch emulator instance](../../gorseller/3ad848-04-tv-emulator-overview-07.png)
   ![Figure 8. TV emulator instance](../../gorseller/de3a4a-04-tv-emulator-overview-08.png)
2. Launch the application in normal or debug mode:

   - To launch the application in normal mode, right-click on the application in the "Explorer" view in VS Code, and select "Tizen: Run Project".
     ![Figure 9. Launch application in normal mode](../../gorseller/060821-04-tv-emulator-overview-09.png)
     The application is packaged, transferred, installed, and launched on the emulator automatically. The launch progress is shown in the VS Code, lower right.
     ![](../../gorseller/c93b73-04-tv-emulator-overview-10.png)
     ![Figure 10. Application launch progress](../../gorseller/5bd6d3-04-tv-emulator-overview-11.png)
   - To launch the application in debug mode, right-click on the application in the "Explorer" view in the VS Code, and select "Tizen: Debug Project".
     ![Figure 11. Launch application in debug mode](../../gorseller/97d196-04-tv-emulator-overview-12.png)
     The application is launched on the emulator, along with the [Web Inspector](../../2-sdk-kullanimi/web-inspector.md).
     ![Figure 12. Web Inspector](../../gorseller/6beeb7-04-tv-emulator-overview-13.png)

## Emulator Features

The TV emulator has the following features:

- **Virtual remote control**
  Using the virtual remote control, you can control the application in the emulator just like on an actual device.

  **Note**: The "POINTER" button on the virtual 2015 Samsung Smart Remote is not supported. Instead, simply use your computer mouse.
- **Emulator Control Panel**
  You can control the state of the emulator dynamically. For more information, see [Emulator Control Panel](../../2-sdk-kullanimi/tv-emulator/emulator-control-panel.md).
- **Context menu options**
  You can right-click the emulator instance to access additional features, such as adjusting the scale of the emulator screen. In the "Advanced" menu, you can change the type of remote control, and take screen shots.
  ![Figure 13. Advanced context menu](../../gorseller/b7aca0-tvemulator_adv_context_menu.png)
- **Captioning**
  You can set captioning options. On the emulator, go to "Settings > General > Accessibility > Caption Settings".
  ![](../../gorseller/a9b932-04-tv-emulator-overview-15.png)

  ![Figure 14. Captioning options](../../gorseller/c20908-04-tv-emulator-overview-16.png)

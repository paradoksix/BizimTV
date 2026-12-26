---
kaynak: https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-emulator.html
indirilme: 2026-12-26
---

# TV Emulator

The TV emulator is a tool that provides an environment similar to a real device, for testing purposes. If you do not have the real device, you can test on a virtual device with similar features.

The TV emulator is a virtual machine that closely resembles a real TV software stack. It reduces the inconvenience of testing the application on a real device, by providing an environment similar to a real device. The emulator provides the actual hardware similar to real device controls, and you can check the application features, such as data processing and user scenarios. The emulator is based on the open source [QEMU project](http://www.qemu.org/).

**Note**: The emulator is slower than a real TV.
For more information on the differences between the TV emulator and real TVs, see [Emulator Limitations](tv-emulator/emulator-limitations.md).

## Creating Emulator Instances

To create an emulator instance:

1. Launch the Emulator Manager.
   In the Tizen Studio menu, select "Tools > Emulator Manager".
2. Click "Create".
   ![Figure 1. Create emulator instance](../gorseller/a1e6bd-tv_develop_getting-started_using-sdk_tv-emulator_figure-2-create-emulator-instance.png)
3. Select the "tv" device image, and click "Next".
   ![Figure 2. Select system image](../gorseller/2cea58-tv_develop_getting-started_using-sdk_tv-emulator_figure-3-select-system-image.png)
4. Select a template for a TV, and click "Next".
   ![Figure 3. Select device template](../gorseller/7e0743-tv_develop_getting-started_using-sdk_tv-emulator_figure-4-select-device-template.png)
5. Check the configuration settings, and click "Finish".

   - In the "General" tab, make sure that the amount of RAM is 1024 MB or greater. The emulator can be unstable with less than 1024 MB of RAM.
     ![Figure 4. Emulator Configuration](../gorseller/cbbea1-tv_develop_getting-started_using-sdk_tv-emulator_figure-5-ram-amount.png)
   - In the "HW Support" tab, make sure that "CPU VT" and "GPU" are switched on. If either value is "OFF", the emulator instance cannot be launched.
     ![Figure 5. Hardware acceleration](../gorseller/ac5e34-creatingemualtor6.png)

     **Note**: If there is a warning message next to "CPU VT", install [Intel® HAXM](https://software.intel.com/en-us/android/articles/intel-hardware-accelerated-execution-manager).
6. Click "Finish".
   ![Figure 6. Finish emulator instance creation](../gorseller/72c4f2-creatingemualtor7.png)

## Launching Applications in the Emulator

To launch an application in an emulator instance:

1. Launch the emulator instance.
   Select the instance from the Emulator Manager list, and click "Launch".
   ![Figure 7. Launch emulator instance](../gorseller/1f2045-tv_develop_getting-started_using-sdk_tv-emulator_figure-8-launch-emulator-instance.png)

   ![Figure 8. TV emulator instance](../gorseller/09a7de-tvemulator_emulator_instance.png)
2. Launch the application in normal or debug mode:

   - To launch the application in normal mode, right-click on the application in the "Project Explorer" view in the Tizen Studio, and select "Run As > Tizen Web Application".
     ![Figure 9. Launch application in normal mode](../gorseller/5befb2-runas1.png)
     The application is packaged, transferred, installed, and launched on the emulator automatically. The launch progress is shown in the Tizen Studio.
     ![Figure 10. Application launch progress](../gorseller/8de6a5-runas2.png)
   - To launch the application in debug mode, right-click on the application in the "Project Explorer" view in the Tizen Studio, and select "Debug As > Tizen Web Application".
     ![Figure 11. Launch application in debug mode](../gorseller/6369b9-debugas1.png)
     The application is launched on the emulator, along with the [Web Inspector](web-inspector.md).
     ![Figure 12. Web Inspector](../gorseller/662c32-tab_sources.png)

## Emulator Features

The TV emulator has the following features:

- Virtual remote control
  Using the virtual remote control, you can control the application in the emulator just like on an actual device.

  **Note**: The "POINTER" button on the virtual 2015 Samsung Smart Remote is not supported. Instead, simply use your computer mouse.
- Emulator Control Panel
  You can control the state of the emulator dynamically. For more information, see [Emulator Control Panel](tv-emulator/emulator-control-panel.md).
- Context menu options
  You can right-click the emulator instance to access additional features, such as adjusting the scale of the emulator screen. In the "Advanced" menu, you can change the type of remote control, and take screen shots.
  ![Figure 13. Advanced context menu](../gorseller/b7aca0-tvemulator_adv_context_menu.png)
- Bridged networking
  You can connect an emulator to a network through a host computer, so that it has its own IP address. For more information, see [Bridged Network Configuration](tv-emulator/bridged-network-configuration.md).
- Captioning
  You can set captioning options. On the emulator, go to "Settings > General > Accessibility > Caption Settings".
  ![Figure 14. Captioning options](../gorseller/5bc189-tvemulator_captioning.png)

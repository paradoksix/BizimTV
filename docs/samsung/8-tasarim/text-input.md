---
kaynak: https://developer.samsung.com/smarttv/design/text-input.html
indirilme: 2026-12-26
---

# Text Input

## Samsung IME

When text input is required, an on-screen keyboard must be provided. You can either create an on-screen keyboard specifically for the application, or use the Samsung IME provided by the Samsung application development tool (SDK).

**Figure 1** shows the basic layout of the Samsung IME.

![](../gorseller/3a4911-text_input_01.png)
![Figure 1: IME screen layout](../gorseller/7a6a3f-text_input_02.png)

### Recommended

Recommended words are provided based on the characters entered by the user. Recommended words are provided by the system by default.

### On-screen Keyboard

The user may select buttons to enter the corresponding characters.

### Input Window

An input window should be displayed in an area where the on-screen keyboard does not overlap it. The input window should be adjusted to ensure that no part of it is hidden.

## Input Methods Using IME

The IME supports the following input methods:

### Four-directional focus moving method (Smart Remote and standard remote control)

Use the UP/DOWN/LEFT/RIGHT buttons to move to the character that you wish to enter. Select the corresponding character to enter it.

![Figure 2: Four-directional focus moving method](../gorseller/5b1e4e-text_input_03.png)

### Input Method Using Physical Keyboard

When there is input from a physical keyboard while the Samsung IME is displayed, the on-screen keyboard disappears as shown in **Figure 3** and the input window moves to the top of the screen.

When the user switches to the remote control, or a mouse/touch pad to select the Input Window, the original IME will be displayed again.

![Figure 3: Input method using keyboards](../gorseller/76c65b-text_input_04.png)

## IME for Consecutive Input

The Samsung IME supports entering two or more input items without the IME turning off.

For consecutive inputs, the Next button is provided instead of Done on the On-screen Keyboard. Selecting the Next button while entering text will complete the current item, and the IME will change to fit the next item. For the last item on Consecutive Input, the Done button will be provided instead of Next.

**For example, when entering the user name and password consecutively in order:**
When Next is selected on the IME for user name input, the input will be completed. The IME will then change to fit password input.

![Figure 4: Entering the user name and password consecutively in order](../gorseller/dcdfe9-text_input_05.png)

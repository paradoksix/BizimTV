---
kaynak: https://developer.samsung.com/smarttv/develop/development-checklist/account.html
indirilme: 2026-12-26
---

# Account

This topic describes test cases and pass criteria related to user account features.

## Device Activation

**AC-DA-01** (TV: Yes, HTV: Yes, Signage: No)

Check that device activation works properly.

Pass criteria:

- Logging in is possible.
- The application is able to access the Web.
- After logging in, the device is added to a recognized devices list on the Web.
- When the TV is connected to the Web, both the TV and the Web show the device as activated.
- For applications with per-installation activation, the device is still activated when relaunching the application.

**AC-DA-02** (TV: Yes, HTV: Yes, Signage: No)

Check that activation code validity is verified.

Pass criteria:

- If an incorrect activation code is entered, a message about the incorrect code is shown and allows the user to try again.

**AC-DA-03** (TV: Yes, HTV: Yes, Signage: No)

Check that device deactivation works properly.

Pass criteria:

- When the device is deactivated in the application or on the Web, the activation status is updated on the device immediately, or when the application is relaunched.

## Paid Content Access

**AC-PA-01** (TV: Yes, HTV: No, Signage: No)

Check that paid content can be purchased.

Pass criteria:

- The test account provided by the content provider has funds available.
- The payment service is accessible.
- When the payment is approved, the correct price is charged to the account.
- The paid content is accessible after purchase.
- The paid content is accessible using the account that purchased it.
- Related Info: [Samsung Checkout](https://developer.samsung.com/SmartTV/develop/guides/samsung-checkout/samsung-checkout.html?device=tv)

**AC-PA-02** (TV: Yes, HTV: No, Signage: No)

Check that rental or subscription content is accessible for the entire rental or subscription period.

Pass criteria:

- When accessing previously-purchased content, the user is not prompted to purchase it.
- For rental or subscription content, the user is not prompted to purchase it again during the rental or subscription period.
- Related Info: [Samsung Checkout](https://developer.samsung.com/SmartTV/develop/guides/samsung-checkout/samsung-checkout.html?device=tv)

## Parental Control

**AC-PC-01** (TV: Yes, HTV: Yes, Signage: No)

Check that the Parental Control settings work properly.

Pass criteria:

- When Parental Control is switched on, a PIN code prompt is displayed.
- If the incorrect PIN code is entered, a message about the incorrect PIN code is shown.
- Access to content is limited based on the selected age setting.
- The displayed content is filtered based on the selected age setting.

## User Login/Logout

**AC-UL-01** (TV: Yes, HTV: Yes, Signage: No)

Check that logging in and out works properly from within the application and from Smart Hub.

Pass criteria:

- The login and logout feature is activated.
- Logging in is possible.
- When launching the application without being logged in, a popup appears asking the user to log in.
- After logging in, the account ID or user nickname is displayed, with the status "logged in".
- After logging out, the "logged out" status is displayed.

**AC-UL-02** (TV: Yes, HTV: Yes, Signage: No)

If the application has a log in function, check that it handles invalid input appropriately.

Pass criteria:

- Only authorized accounts can log in.
- If the account name or password is incorrect, or the input format is invalid, appropriate error messages are shown.

**AC-UL-03** (TV: Yes, HTV: Yes, Signage: No)

Check that logging in again to the application works properly.

Pass criteria:

- For applications that do not save the user login status, when the application is relaunched, the user is able to log in again.

**AC-UL-04** (TV: Yes, HTV: Yes, Signage: No)

If the application has a "remember" function, check that it works properly.

Pass criteria:

- If the "remember" function was activated during login, when the application is relaunched, the account information is recalled.

**Note**: You must make sure that all user login information is deleted when the application is uninstalled. After deleting and reinstalling the application, there must be no user login information available from the previous installation.

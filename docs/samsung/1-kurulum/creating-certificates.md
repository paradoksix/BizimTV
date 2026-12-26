---
kaynak: https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html
indirilme: 2026-12-26
---

# Creating Certificates

All applications must be signed with valid certificates before they can be installed or run. This topic describes how to create a certificate profile you can use to sign your applications.

According to the Tizen policy, all applications must be signed with valid certificates before they can be installed or run. The signature verifies the source of the application and makes sure it has not been tampered with since its publication. A certificate profile is a combination of the certificates used for signing, and it can be created using the Certificate Manager. The active certificate profile is used when packaging your application.

## Prerequisites

To create or import certificates, you need:

- Samsung Certificate Extension
  For more information, see [Installing Samsung TV SDK](installing-tv-sdk.md).
- Samsung Developers Portal account
- Device ID (DUID) for the target device on which you want to install your application

## Creating a Certificate Profile

A certificate profile consists of an author certificate and 1 or more distributor certificates.

To create a certificate profile:

1. In the Tizen Studio menu, select "Tools > Certificate Manager".
   ![Figure 1. Launch the Certificate Manager](../gorseller/ebd309-certificateprofile1.png)

   **Note**: In Tizen Studio 2.0 and lower, if the Tizen Studio and the Certificate Manager are running at the same time, the Certificate Manager can freeze. To avoid this issue, after launching the Certificate Manager, close the Tizen Studio.
2. Click "Cancel" on "Migration for Certificate Profile" dialog.
   ![Figure 2. Migration for Certificate Profile](../gorseller/3a4785-migration-of-certificate-profile.png)
3. Click "+".
   ![Figure 3. Create a new certificate profile](../gorseller/1fbde1-certificateprofile2.png)
   The certificate profile creation wizard opens.
4. Click "Samsung".
   ![Figure 4. Select certificate profile type](../gorseller/61f634-certificateprofile3.png)
5. Select "TV", and click "Next".
   ![Figure 5. Select device type](../gorseller/b31133-certificateprofile4.png)
6. Enter a name for the certificate profile, and click "Next".
   ![Figure 6. Certificate profile name](../gorseller/f60634-certificateprofile5.png)
7. Add an author certificate.

   - To create a new author certificate:
     You can create a new author certificate or import an existing one.

     1. Select "Create a new author certificate" and click "Next".
        ![Figure 7. Create new author certificate](../gorseller/a562d6-authorcertificate1.png)
     2. Enter the required information, and click "Next".
        ![Figure 8. Define author information](../gorseller/527cab-authorcertificate2.png)
     3. Sign in with your Samsung Developer account.
        ![Figure 9. Samsung Developer account sign-in](../gorseller/f09ef1-samsung_account_login.png)
     4. Define a backup path for your certificate file, and click "Next".
        ![Figure 10. Define backup path](../gorseller/6fe741-authorcertificate4.png)

     **Important**: Keep your certificates backed up in a safe location. When you update your published applications, the update must be signed with the same author certificate as the original application. If the applications are signed with different author certificates, the update can be recognized as a different application and not an update.
   - To import an existing author certificate:
     If you already have an author certificate ("author.p12" file), you can import it.

     1. Select "Select an existing author certificate", and click "Next".
        ![Figure 11. Import existing author certificate](../gorseller/80aecf-importingexistingauthorcertificate1.png)
     2. Define the existing certificate, and click "Next".
        ![Figure 12. Define existing author certificate](../gorseller/6d9545-importingexistingauthorcertificate2.png)
8. Add a distributor certificate:

   1. Select "Create a new distributor certificate" and click "Next".
      ![Figure 13. Create new distributor certificate](../gorseller/5fc5ca-distributorcertificate1.png)
   2. Define the privilege level you need, and add the device ID (DUID) for the target device. You can enter the DUID manually, or by clicking "+" next to the connected device in the list.
      ![Figure 14. Define privilege and device ID](../gorseller/1a5abe-distributorcertificate2.png)

   **Note**: To view the device ID, on your device, go to "Menu > Support > Contact Samsung > Unique Device ID".
9. To close the certificate profile creation wizard, click "Finish".
   ![Figure 15. Distributor certificate created](../gorseller/eb79d3-distributorcertificate3.png)

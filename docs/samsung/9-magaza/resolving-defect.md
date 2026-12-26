---
kaynak: https://developer.samsung.com/tv-seller-office/guides/applications/resolving-defect.html
indirilme: 2026-12-26
---

# Resolving Defects

This guide explains how to fix and update defects in a TV application that has been requested for distribution.

## Resolving Application Defect

An application that has been requested to be released is reviewed by Samsung and tested for verification, and it may be rejected during this process. If a defect is found in the application during the verification process, it cannot be released.

These issues are reported through the **"Applications > Defect Resolve"** menu, and the seller must resolve the issue and resubmit it.

**Note**: The "Applications > Defect Resolve" menu is shown to sellers after a problem is reported following the application release request.

![](../gorseller/3a8187-defect-resolve-list.png)

On the **"Defect Resolve"** page, a list of defects is listed by model group, and you can check which defects need to be resolved.

| Defect Status | Description |
| --- | --- |
| **Open** | There are defects to be resolved. |
| **Resolve** | The defect has been resolved, and Samsung will check and confirm the resolution when a new version is submitted. |
| **Platform** | The application defect has been caused by the platform and it must be resolved by Samsung. |
| **Close** | Samsung confirms that the defect has been resolved and the process is completed. |

The "Tizen XX" number shown next to the model group is information about the latest Tizen version that the application has submitted, meaning this defect was found in that Tizen version.

If you select one of the defects, you can view the details of that defect.

| Field | Description |
| --- | --- |
| **Defect ID** | Each defect has a unique defect ID in the format 'DF-Created Date-Model Group'. |
| **Defect Status** | The status information of the defect can help you identify the defect that needs to be resolved. |
| **Created Date** | The date when defect is reported for the first time. |
| **Model Group** | The model group where the defect occurred. The same defect can occur in several model groups. |
| **Defect Degree** | Samsung classifies defect severity in 3 levels: A > B > C. |
| **Frequency** | How often the defect happened during verification: Always, Sometimes, Once. |
| **Critical Defect** | The defect defined as critical by Samsung, together with an explanation for the classification. |
| **Check Item** | Explains what test was executed when the defect occurred. |
| **Actual Result** | Explains what actually happened when performing the test listed under 'Check Item'. |
| **Expected Result** | Explains the test result expected when performing the test listed under 'Check Item'. |
| **Procedure** | Explains the detailed test steps. |
| **Pre-condition** | Explains the test conditions to be prepared. |
| **Attachment** | Contains a screenshot or log attached by the tester, for reference. |

In addition, you can check the tested TV environment information, and Samsung provides a guide for resolving the defect, so refer to this information to aid in the resolution.

| Field | Description |
| --- | --- |
| **App Version** | Application version that was tested. |
| **Model Name** | TV model information that was tested. |
| **Firmware Version** | Firmware version of the TV that was tested. |
| **Smart Hub Version** | Smart Hub version of the TV that was tested. |
| **Infolink Version** | Infolink version of the TV that was tested. |

If you have more questions about the defect, click the **"1:1 Q&A"** button to register your question, and you can get direct support from a Samsung representative.

After fixing the defect, click the **"Resolve"** button to enter the cause and resolution of the defect, and change the defect status to 'Resolve'.

| Input Field | Description |
| --- | --- |
| **Defect Cause** | Choose one of the following for the cause of the defect: App defect, Cannot reproduce, Not a defect, Samsung/Platform defect. |
| **Solution Type** | Choose one of the following for the defect resolution method: Fixed, No need to fix, Supported by Samsung, Won't fix. |
| **Solution Explanation** | Describe how to solve the defect in detail. |
| **Attachment** | Attach any relevant supplementary information, if you have it. |
| **Model Group** | Select all model groups with this defect resolved. |

If you believe that the defect is not fatal and does not interfere with the functionality of the application, you can resolve it by selecting 'No need to fix' or 'Won't fix'.

After entering all required information and clicking the **"Done"** button, the status of the defect is changed to **'Resolve'**.

After resolving all reported defects, you must submit the corrected version of the application by clicking the **"Request New Release"** button on the **"Applications > Distribute"** page so that Samsung can verify it again.
The verification process does not automatically proceed even if the defect status is 'Resolve'.

**Warning**: When requesting the release of a new application version, you cannot select a model group that contains one or more defects. They all need to be fixed first.

## Resolving Compatibility Defect

Whenever a new Smart TV model is released or a new Tizen version is released to upgrade the previous model group, Samsung conducts its own compatibility tests to ensure that the applications being serviced by the existing model and the Tizen version can be serviced normally by the new model and the Tizen version.

This process takes place before new model groups and Tizen versions are released to the TV Seller Office, reporting to the Seller any compatibility issues that need to be fixed before the application is released to the new model and Tizen versions.

These issues can be viewed in the **"Applications > Compatibility Defect"** menu, the seller must submit an application version that fixes them.

**Note**: The "Applications > Compatibility Defect" menu is available to sellers if a compatibility problem has been reported.

On the **"Compatibility Defect"** page, a list of compatibility defects is listed by model group and you can check which defects need to be resolved.

| Defect Status | Description |
| --- | --- |
| **Open** | There are defects to be resolved. |
| **Resolve** | The defect has been resolved, and Samsung will check and confirm the resolution when a new version is submitted. |
| **Platform** | The application defect has been caused by the platform and it must be resolved by Samsung. |
| **Postpone** | Reported as a defect, but withheld. No need to fix. |
| **Close** | Samsung confirms that the defect has been resolved and the process is completed. |

The "Tizen XX" number shown next to the model group is information about the Tizen version in the model group, meaning this defect was found in that version.

If you select one of the defects, you can view the details of that defect.

| Field | Description |
| --- | --- |
| **Defect ID** | Each defect has a unique compatibility defect ID in the format 'DFC-Created Date-Model Group'. |
| **Defect Status** | The status information of the defect can help you identify the defect that needs to be resolved. |
| **Created Date** | The date when defect is reported for the first time. |
| **Model Group** | The model group where the defect occurred. The same defect can occur in several model groups. |
| **Defect Degree** | Samsung classifies defect severity in 3 levels: A > B > C. |
| **Frequency** | How often the defect happened during verification: Always, Sometimes, Once. |
| **Check Item** | Explains what test was executed when the defect occurred. |
| **Expected Result** | Explains the test result expected when performing the test listed under 'Check Item'. |
| **Procedure** | Explains the detailed test steps. |
| **Pre-condition** | Explains the test conditions to be prepared. |
| **Attachment** | Contains a screenshot or log attached by the tester, for reference. |

In addition, you can check the tested TV environment information, and Samsung provides a guide for resolving the defect, so refer to this information to aid in the resolution.

| Field | Description |
| --- | --- |
| **App Version** | Application version that was tested. |
| **Model Name** | TV model information that was tested. |
| **Firmware Version** | Firmware version of the TV that was tested. |
| **Smart Hub Version** | Smart Hub version of the TV that was tested. |
| **Infolink Version** | Infolink version of the TV that was tested. |

If you have more questions about the defect, click the **"1:1 Q&A"** button to register your question, and you can get direct support from a Samsung representative.

After fixing the defect, click the **"Resolve"** button to enter the cause and resolution of the defect, and change the defect status to 'Resolve'.

| Input Field | Description |
| --- | --- |
| **Defect Cause** | Choose one of the following for the cause of the defect: App defect, Cannot reproduce, Not a defect, Samsung/Platform defect. |
| **Solution Type** | Choose one of the following for the defect resolution method: Fixed, No need to fix, Supported by Samsung, Won't fix. |
| **Solution Explanation** | Describe how to solve the defect in detail. |
| **Attachment** | Attach any relevant supplementary information, if you have it. |
| **Model Group** | Select all model groups with this defect resolved. |

If you believel that the defect is not fatal and does not interfere with the functionality of the application, you can resolve it by selecting 'No need to fix' or 'Won't fix'.

After entering all required information and clicking the **"Done"** button, the status of the defect is changed to **'Resolve'**.

After resolving all reported defects, you must submit the corrected version of the application by clicking the **"Submit Compatibility Version"** button on the **"Applications > Distribute"** page for re-validation by Samsung.
The verification process does not automatically proceed even if the defect status is 'Resolve'.

**Warning**: Model groups that contain defects cannot be selected when submitting a compatibility version, you need to fix all the defects first.

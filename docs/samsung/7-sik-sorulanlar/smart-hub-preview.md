---
kaynak: https://developer.samsung.com/smarttv/develop/faq/smart-hub-preview.html
indirilme: 2026-12-26
---

# Smart Hub Preview Q&A

The following questions are related to implementing the Smart Hub Preview feature.

FAQ Search Form

Search

Q1. What is Smart Hub Preview?

Smart Hub Preview is a feature for Samsung Smart TVs that allows you to show content when the user hovers over your application icon in the launcher. The user can click the preview tile to open the content directly within the application. You can use the preview to promote new or personalized content to the user. For more information, see [Smart Hub Preview](../5-uygulama-gelistirme/smart-hub-preview.md).

TV

HTV

#smart hub preview

Q2. Why are preview tiles not appearing properly when the application is launched?

Make sure your JSON file URL and the defined tile image URLs are valid. Invalid tile image URLs can cause unexpected Smart Hub Preview behavior.

TV

HTV

#tile image

#preview tile

Q3. Which TV models support Smart Hub Preview?

Smart Hub Preview is supported since 2016 TV models. It is also supported on the TV emulator since Tizen TV Extension 2.3.1.

TV

HTV

#tv model

Q4. How do I implement the background service application for a personal preview?

When implementing a personal preview, the background service application is required. While the foreground application performs the main application tasks, such as showing content, the background service application serves information to show in the preview. For more information on implementing a personal preview, including the background service application, see [Implementing Personal Preview](../5-uygulama-gelistirme/implementing-personal-preview.md).

TV

HTV

#personal preview

#background service application

Q5. What are the Smart Hub Preview tile image size requirements?

Smart Hub Preview tile images must be at least 250 px tall, with an aspect ratio of 16:9, 4:3, 1:1, or 2:3. Larger images are reduced to fit the specified aspect ratio. For more information, see [Tile Element Specifications](../5-uygulama-gelistirme/smart-hub-preview.md).

TV

HTV

#tile size

#image size requirements

Q6. What is the maximum length for a Smart Hub Preview section or tile title and subtitle?

Since languages can have different display character widths, there is no defined text length limit. However, long titles or subtitles can cause unintended Smart Hub Preview behavior.

TV

HTV

#text length limit

Q7. Can the tile title and subtitle be shown even when the tile does not have focus?

The title and subtitle are only shown when the tile has focus. If you want to show text on the tile image even when it does not have focus, you can implement the text in the tile image itself.

TV

HTV

#show text on tile image

Q8. Which media types can the JSON file be defined as?

You can define the JSON file as either "text/plain" or "application/json" type.

TV

HTV

#json file

#media type

Q9. What is the minimum update interval for the Smart Hub Preview feed?

By default, the preview content is updated every 10 minutes and whenever the TV is switched on.

You can also define a specific update time with the `expires` property, and define a new update time in the updated feed. The minimum time between updates is 10 minutes. After the feed updates at the defined time, if no new `expires` property is specified, the preview content is updated every 10 minutes.

TV

HTV

#feed update

#update interval

Q10. Can Smart Hub Preview show different content depending on the TV model group?

To show different content on Smart Hub Preview for specific model groups, such as 4K UHD video content on UHD TVs, you can implement a public preview. Create a separate application version that shows preview content from a different JSON file URL, and submit it for the applicable model groups.

Alternatively, you can implement a personal preview, which allows you to customize the preview content for the user. Use the [ProductInfo API](../5-uygulama-gelistirme/productinfo-api.md) to retrieve the model information from the TV, and use the background service application to serve content based on the model information retrieved.

TV

HTV

#smart hub preview

#model group

Q11. Why are the Smart Hub Preview tiles missing when I test the application from a USB drive?

If the application is installed from a USB removable drive on a 2017 or later TV model, Smart Hub Preview does not work. This is a known limitation.

TV

HTV

#missing tile

Q12. My preview content is not updating regularly. How do I fix this?

The preview content is updated in the following scenarios:

- When the application is added to the launcher.
- When the TV is switched on, after being fully powered off.
- Every 10 minutes.
- For a public preview, at the time defined by the `expires` parameter in the JSON file. The `expires` parameter value must be a time no more than 1 week into the future.
- For a private preview, at a frequency defined by the background service application, based on the timestamp of the current JSON content. You can store the JSON content and timestamp in local storage using the [Filesystem API](../5-uygulama-gelistirme/filesystem-api.md).

To implement preview content updates:

- For a public preview, you must request the JSON file from the external URL defined in the `use.preview` metadata key of the `config.xml` file.
  If the public preview does not refresh properly:
  - Make sure that the JSON data received is valid.
  - Check that the `expires` parameter is correctly defined.
- For a private preview, you must launch the background service application as a node module, and trigger the `ON-START()` and `onRequest()` event handlers.
  If the private preview does not refresh properly:
  - Make sure the background service application is running without errors.
- If the background service application encounters an issue and must close, check that it is terminated properly using the `getCurrentApplication().exit()` method. If the background service application is not properly terminated, it cannot be relaunched at the next 10 minute interval.

TV

HTV

#background service application

#updating preview content

Q13. In my preview-enabled application, video playback is corrupted and images are not showing. How do I fix this?

Before launching the background service application, make sure the TV supports it:

```
tizen.systeminfo.getCapability("http://tizen.org/feature/web.service");
```

When you use the `launchControl()` method to launch a background service application on a TV that does not support service applications, it causes unexpected behavior in the foreground application, such as missing images and corrupted video playback.

TV

HTV

#background service application

#missing image

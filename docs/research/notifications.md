# Notifications on Android and iOS: what ARENA can customise

Research · 22 Dec 2026 · For `apps/mobile` (Expo SDK 58, React Native 0.88). `expo-notifications` is not a dependency yet, and nothing here adds it.

## Summary
1. **Android lets us customise part of it.** The app chooses the words, the small icon's shape, one accent colour, an image, a template (big picture, big text, inbox, progress) and its channels. The system draws the card: background, text colours, header and app name. Since Android 12 a custom layout only fills a small box inside the system header (48 dp tall when collapsed).
2. **Notification dots: the launcher picks the colour, and the app can't change it.** The app can turn dots off per channel, set the count and choose the icon shown in the long-press menu. That is all.
3. **iOS allows less.** The app icon on each notification is fixed. The app can add an image (a push needs a Notification Service Extension), a custom expanded view (Content Extension), an interruption level and the badge number. The sender-avatar look is only for messages and calls between people, so it doesn't fit ARENA's status notifications.
4. **Expo covers most of the basics:** icon, colour, channels, badge count, action buttons, interruption level and a push image (shown on Android with no extra work). We need native work for the iOS image, the expanded view, Android big pictures and Android Live Updates. `expo-widgets` covers iOS Live Activities.
5. **Plan:** start each title with the status word and send one arena photo to both systems. On Android, use the Live Pin icon with Signal green and four channels. Add the native extras after that.

---

## Android

### Notification dots: who picks the colour
The launcher picks the colour, and the app can't change it. Android describes the dot only as a "colored badge" that supported launchers draw on Android 8.0 and later. No notification or channel API takes a dot colour ([About notifications](https://developer.android.com/develop/ui/compose/notifications), [Modify a notification badge](https://developer.android.com/develop/ui/views/notifications/badges), [NotificationCompat.Builder](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder)).

In AOSP's Launcher3 (Android's open-source launcher), the dot colour comes from the launcher's own theme attribute `notificationDotColor` ([BubbleTextView.java](https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/src/com/android/launcher3/BubbleTextView.java)). On Android 12+ that attribute is `system_accent3_200` in light mode and `system_accent3_100` in dark ([values-v31/colors.xml](https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/res/values-v31/colors.xml)). Both come from the wallpaper palette: accent3 is "playful, analogous", the wallpaper's hue turned 60° ([AOSP Material You](https://source.android.com/docs/core/display/material)). A 2017 Launcher3 change took the dot colour from the app icon ([commit](https://android.googlesource.com/platform/packages/apps/Launcher3/+/7092db02410562026da17a7b38f48025cc847de2)), which is likely where the "it comes from the icon" idea started. Pixel Launcher's code isn't public, and Google doesn't document its rule. Samsung doesn't document its badge colour either (see One UI below).

What the app can do ([badges](https://developer.android.com/develop/ui/views/notifications/badges)):
- `NotificationChannel.setShowBadge(false)` turns dots off for one channel.
- `setNumber()` sets the count in the long-press menu. Launchers that support counts may also show it on the badge ([NotificationCompat.Builder](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder)).
- `setBadgeIconType()` picks the large or small icon for the long-press menu. Some launchers ignore it.

### What the app sets and what the system sets
| Part | Who decides | Source |
|---|---|---|
| Small icon shape | App (`setSmallIcon`), alpha channel only | [Android 5.0 changes](https://developer.android.com/about/versions/lollipop/android-5.0-changes) |
| Colour behind the small icon | App (`setColor`), or the system theme colour if unset (Android 12+) | [Design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications) |
| Status bar icon | System, a monochrome version of the small icon | [Design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications) |
| App name, timestamp | System (time can be set or hidden) | [About notifications](https://developer.android.com/develop/ui/compose/notifications) |
| Title, text, large icon, picture, actions | App | [About notifications](https://developer.android.com/develop/ui/compose/notifications) |
| Card background and text colours | System and device maker (`setColorized` only for foreground services and media) | [Custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification), [Builder](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder) |
| Sound, heads-up, lock screen | Channel importance, then the user | [Channels](https://developer.android.com/develop/ui/views/notifications/channels) |
| Dot colour, dot or number | Launcher | see above |

### Small icon
- **White on transparent.** "The system ignores all non-alpha channels in action icons and in the main notification icon… The system draws notification icons in white" ([Android 5.0 changes](https://developer.android.com/about/versions/lollipop/android-5.0-changes)). Expo repeats it: "the icon must be all white with a transparent background" ([Expo notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)).
- **A coloured icon becomes a white blob.** Only the alpha channel is used, so every opaque pixel turns white. A full-colour square app icon shows as a white square.
- **Size: 24 × 24 dp, shape inside a 22 × 22 dp optical square**, "entirely white" ([Android iconography guide, archived in AOSP, 2013](https://android.googlesource.com/platform/frameworks/base/+/cd92588/docs/html/design/style/iconography.jd)). The current site has no size table that we could find. Android's density ratios are 1×, 1.5×, 2×, 3× and 4× ([screen densities](https://developer.android.com/training/multiscreen/screendensities)):

| Density | Full icon | Safe shape |
|---|---|---|
| mdpi | 24 px | 22 px |
| hdpi | 36 px | 33 px |
| xhdpi | 48 px | 44 px |
| xxhdpi | 72 px | 66 px |
| xxxhdpi | 96 px | 88 px |

- Expo takes a single "96x96 all-white png with transparency" ([config plugin](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)). The plugin then writes all five sizes from a 24 px baseline ([plugin source, sdk-58](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/plugin/src/withNotificationsAndroid.ts)).
- **For the Live Pin:** keep the pin inside the middle 88 × 88 px of the 96 px file. The Signal live dot can't be green here. It can only be a cut-out in the white shape.

### Accent colour
- `setColor` sets the "accent color… applied by the standard Style templates". "The current template design constructs a colorful header image by overlaying the icon image (stenciled in white) atop a field of this color" ([Notification.color](https://developer.android.com/reference/android/app/Notification#color)). Android 5.0 describes it as "an accent color in a circle behind your icon image" ([5.0 changes](https://developer.android.com/about/versions/lollipop/android-5.0-changes)).
- **Android 12+:** "the system derives the icon color from the notification color you set in the app. If the app doesn't set the color, it uses the system theme color. Previously, the color was gray" ([design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications)). The icon sits at the leading edge of the header. Android 12's template figure draws it as a circle ([12 behaviour changes](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)), and the current design guide's figures draw a rounded square. The shape is up to the system.
- **What the circle looks like, from Android's own code (AOSP, checked 22 Dec 2026).** The circle is filled with our colour and the icon is cut out of it in the card's colour: "color it with the foreground color and colorize the icon itself with the background color, creating an inverted effect" ([CachingIconView.java](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/com/android/internal/widget/CachingIconView.java)). The fill is our `setColor`, nudged by `ContrastColorUtil.resolveContrastColor` until it reads on the card; with no colour set it is the wallpaper theme's `materialColorPrimary`. The card is `materialColorSurfaceContainerHigh`, the text `materialColorOnSurface` and `OnSurfaceVariant` ([Notification.java, `processSmallIconColor` and `Colors.resolvePalette`](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/app/Notification.java)). So with Signal, Android shows a Signal circle with the pin in the card's dark grey: close to "Black on Signal", the brand's own pairing. Device makers can change this; check on a Galaxy.
- **The 2025 template** (AOSP's redesign, behind a flag): a 40 dp circle with 8 dp padding, so the icon draws at 24 dp; 16 dp margins; the title and time share the top line; the large icon sits at the end, 48 dp with 5 dp corners, cropped to fill ([dimens.xml](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/values/dimens.xml), [collapsed layout](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/layout/notification_2025_template_collapsed_base.xml), [outline](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/res/res/drawable/notification_large_icon_outline.xml)). Older versions draw a 24 dp circle in the header. The kit draws the 2025 layout.
- **`setColorized(true)`** turns the whole card that colour. "For most styles, the coloring will only be applied if the notification is for a foreground service notification", except MediaStyle with a media session ([NotificationCompat.Builder](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder)). ARENA uses neither, so the card stays the system's colour. Live Updates must not be colorized ([Live updates](https://developer.android.com/develop/ui/compose/notifications/live-update)).
- **Expo:** the plugin has a `color` option (default `#ffffff`), and each notification can set its own `color` in its content ([Expo notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)). The plugin also registers it as FCM's default colour, so pushes that FCM shows itself get the same colour ([plugin source](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/plugin/src/withNotificationsAndroid.ts)).

### Large icon
- `setLargeIcon` is optional: "usually used only for contact photos. Don't use it for your app icon" ([About notifications](https://developer.android.com/develop/ui/compose/notifications)). Use it when the image adds to the content. It should be round for a person and square otherwise, and never used for branding ([design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications)). An arena photo counts as content, so it fits.
- **Where it sits:** in the design guide's anatomy figure, the large icon is on the right of the collapsed card, before the expand button. A person's avatar in a conversation leads on the left, with the app icon as a small badge ([design guide, figure 2](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications)).
- **Expo:** the plugin's `largeIcon` "is resized to 64x64 dp and shown next to the notification text. A notification that carries its own image uses that image instead" ([Expo notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)). Don't set it to the ARENA logo, because that is branding. When Expo builds the notification on Android in SDK 58, a push image becomes the large icon and the expanded view uses `BigTextStyle`. It never builds a `BigPictureStyle` ([ExpoNotificationBuilder.kt, sdk-58](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/android/src/main/java/expo/modules/notifications/notifications/presentation/builders/ExpoNotificationBuilder.kt)).

### Styles
| Style | What it does | For ARENA |
|---|---|---|
| `BigTextStyle` | More text when expanded ([expanded](https://developer.android.com/develop/ui/views/notifications/expanded)) | Booking details. Expo already uses it |
| `BigPictureStyle` | Large image when expanded. With `setLargeIcon` + `bigLargeIcon(null)` it shows a thumbnail when collapsed ([expanded](https://developer.android.com/develop/ui/views/notifications/expanded)) | Arena photo. Needs native code |
| `InboxStyle` | Up to six one-line items ([expanded](https://developer.android.com/develop/ui/views/notifications/expanded)) | A tournament round's results |
| `MessagingStyle` | Messages between people. The conversation section also needs a long-lived sharing shortcut (Android 11+) and is "intended… [for] real-time conversations" ([conversations](https://developer.android.com/develop/ui/views/notifications/conversations)) | No, unless real player chat ships |
| `ProgressStyle` (Android 16) | "User-initiated start-to-end journeys", with points and segments, e.g. rideshare, delivery, navigation ([progress-centric](https://developer.android.com/develop/ui/views/notifications/progress-centric)) | Check-in to kick-off, later |
| `MetricStyle` (Android 17, API 37) | Named in the Live Updates guide for status chips ([Live updates](https://developer.android.com/develop/ui/compose/notifications/live-update)) | Not studied further |

**Live Updates (promoted ongoing notifications, Android 16)** ([Live updates](https://developer.android.com/develop/ui/compose/notifications/live-update)):
- **Where they show:** at the top of the drawer, on the lock screen and as a status bar chip. The card is expanded and can't be collapsed. The user can demote one.
- **Requirements:** the Standard, BigText, Call, Progress or Metric style; the `POST_PROMOTED_NOTIFICATIONS` permission; `setRequestPromotedOngoing`; ongoing; a title. Not allowed: `RemoteViews`, colorized, or a channel at `IMPORTANCE_MIN`. Device makers can add their own rules.
- **Status chip:** up to 96 dp wide. It shows `setShortCriticalText` in full only if the text is under 7 characters, so "7 pm" fits.
- **Fit for ARENA:** Google lists "upcoming calendar events", alerts, ads and chat as wrong uses. Signing up for a tournament can justify a Live Update "when the scheduled event begins", and only when it is imminent. Following a game the user chose to watch is allowed if there is an **Unpin** action. So: check-in and kick-off countdown for the player's own booking, and live score for a game they follow. No early reminders.

### Custom layouts
- Use `DecoratedCustomViewStyle` with `RemoteViews` through `setCustomContentView` / `setCustomBigContentView` ([custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification)).
- **Android 12 (API 31):** apps that target it "can't create fully custom notifications". The system wraps custom content in the standard template, with the icon and expand control when collapsed, and the icon, app name and collapse control when expanded ([12 behaviour changes](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)).
- **Height:** collapsed custom content dropped "from 106dp to 48dp", and there is less horizontal space ([12 behaviour changes](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications)). On some versions the limits are 48 dp collapsed, 88 dp heads-up and 252 dp expanded ([custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification)). Expo's widgets docs give about 64 dp, 88 dp and up to 256 dp ([expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/)). Design to Android's numbers: 48 / 88 / 252 dp.
- The background "can vary across devices and versions". Use the `TextAppearance.Compat.Notification` styles and no background image ([custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification)). Custom views also stop a notification from becoming a Live Update.
- **For ARENA:** not worth it. A status title plus a photo gets most of the value.

### Channels and importance
- From Android 8, every notification belongs to a channel. Users control each channel. Once a channel exists, the app can change only its name and description ([channels](https://developer.android.com/develop/ui/views/notifications/channels)).

| What the user sees | Constant | Behaviour ([channels](https://developer.android.com/develop/ui/views/notifications/channels)) |
|---|---|---|
| Urgent | `IMPORTANCE_HIGH` | Sound and heads-up |
| High | `IMPORTANCE_DEFAULT` | Sound |
| Medium | `IMPORTANCE_LOW` | No sound |
| Low | `IMPORTANCE_MIN` | No sound, not in the status bar |
| None | `IMPORTANCE_NONE` | Not shown |

- Every level except None still appears in the drawer and as a launcher badge, unless the channel turns badges off ([channels](https://developer.android.com/develop/ui/views/notifications/channels)). Users can also turn lock-screen display on or off per channel ([About notifications](https://developer.android.com/develop/ui/compose/notifications)).
- Android 13+ asks for notification permission, and "this prompt will not appear until at least one notification channel is created" ([Expo notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)). So we create channels before asking.

### Material You and the shade
- Since Android 12, dynamic colour builds the palette from the user's wallpaper ([dynamic colour](https://developer.android.com/develop/ui/views/theming/dynamic-colors)). AOSP turns one source colour into five tonal palettes and strongly recommends that System UI use them: accent colours for foreground, neutrals for backgrounds ([AOSP Material You](https://source.android.com/docs/core/display/material)).
- The notification background "can vary across devices and versions" ([custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification)). No API lets an app theme the shade. Our only colour levers are `setColor` and, for foreground services and media only, `setColorized`.

### Samsung One UI
- **Badges:** the user picks **Number** or **Dot** under Settings › Notifications › Advanced settings › App icon badges ([Samsung: control app notifications](https://www.samsung.com/us/support/answer/ANS10002521/), [One UI Home](https://www.samsung.com/us/support/answer/ANS10003678/)). The app can't choose. Samsung doesn't say whether the number comes from the app's `setNumber` or from the count of notifications.
- **Badge colour:** Samsung's support pages and One UI colour guide don't state it, and don't say anyone can change it ([One UI colour system](https://developer.samsung.com/one-ui/color/system.html)). No Android API sets it.
- **Cards:** the user picks a **Brief** or **Detailed** pop-up style, per app since One UI 8 ([One UI 8 notification settings](https://www.samsung.com/sa_en/support/mobile-devices/how-to-use-updated-notification-settings-in-samsung-one-ui-8/)). Edge lighting colour is the user's choice too: auto, custom, or colours set for keywords ([Samsung: edge lighting](https://www.samsung.com/us/support/answer/ANS10003383/)). An app can't set any of these.
- **Now bar:** the lock screen shows live notifications from "apps that support the Now bar", picked per app by the user ([Samsung: Now bar](https://www.samsung.com/ph/support/mobile-devices/how-to-use-the-now-bar-on-the-lock-screen-of-your-samsung-galaxy-device/)). Samsung doesn't say which third-party apps qualify.
- Samsung doesn't document how One UI draws the small icon and accent colour in its cards. Test on a Galaxy.

---

## iOS

### The app icon is fixed
- "The system automatically displays a large version of your app icon at the leading edge of each notification; in a communication notification, the system displays the sender's contact image badged with a small version of your icon" ([HIG: notifications](https://developer.apple.com/design/human-interface-guidelines/notifications)). No API sets a different icon per notification.
- **Communication notifications** are for "direct communications — like phone calls and messages". Everything else is a noncommunication notification ([HIG: managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications)). They need the Communication Notifications capability, `INSendMessageIntent` (or `INStartCallIntent`) in `NSUserActivityTypes`, a donated interaction, and the content updated in a Notification Service Extension ([implementing communication notifications](https://developer.apple.com/documentation/usernotifications/implementing-communication-notifications), [WWDC21](https://developer.apple.com/videos/play/wwdc2021/10091/)). **ARENA should not use them** for bookings, check-in or results. They would only fit if real chat between players ships.

### Images
- `UNNotificationAttachment` adds audio, an image or a video. Images can be JPEG, GIF or PNG up to 10 MB. Local notifications add the file when they are created. Remote ones need a notification service extension to download it ([UNNotificationAttachment](https://developer.apple.com/documentation/usernotifications/unnotificationattachment)).
- The extension runs only when the push shows an alert and `aps` has `"mutable-content": 1`. It gets about 30 seconds ([UNNotificationServiceExtension](https://developer.apple.com/documentation/usernotifications/unnotificationserviceextension), [modifying content](https://developer.apple.com/documentation/usernotifications/modifying-content-in-newly-delivered-notifications)).
- Expo push sends `richContent: { image }` with `mutableContent: true`. "On iOS, you need to add a Notification Service Extension target" ([Expo: sending notifications](https://docs.expo.dev/push-notifications/sending-notifications/)).

### Custom expanded view (long press)
- The banner is the system's. When the user presses it, a **Notification Content Extension** can supplement or replace the full view: layout, fonts and styling, payload data, "custom images or branding" ([customizing the appearance](https://developer.apple.com/documentation/usernotificationsui/customizing-the-appearance-of-notifications)).
- It is tied to notification categories, declares an initial height-to-width ratio, and can hide the default content ([UNNotificationContentExtension](https://developer.apple.com/documentation/usernotificationsui/unnotificationcontentextension)). It should build its view fast, without network calls ([customizing the appearance](https://developer.apple.com/documentation/usernotificationsui/customizing-the-appearance-of-notifications)).

### Interruption levels
From [HIG: managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications) (iOS 15+, [UNNotificationInterruptionLevel](https://developer.apple.com/documentation/usernotifications/unnotificationinterruptionlevel)):

| Level | Overrides scheduled summary | Breaks through Focus | Overrides Ring/Silent | ARENA use |
|---|---|---|---|---|
| Passive | No | No | No | Near you |
| Active (default) | No | No | No | Booked, results |
| Time Sensitive | Yes | Yes | No | Kick-off soon, check-in open |
| Critical | Yes | Yes | Yes | Never (approved entitlement, health and safety) |

- **Time Sensitive** fits "your game starts in 30 minutes". The event should be "happening now or will happen within an hour". The first time, iOS explains it and offers a way to turn it off. Never use it for marketing ([HIG: managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications), [timeSensitive](https://developer.apple.com/documentation/usernotifications/unnotificationinterruptionlevel/timesensitive)).
- It needs the Time Sensitive capability enabled in Xcode ([WWDC21](https://developer.apple.com/videos/play/wwdc2021/10091/)). In Expo that is an entry in `ios.entitlements` ([app config](https://docs.expo.dev/versions/v58.0.0/config/app/)), not a plugin option.
- Critical needs an approved entitlement ([critical](https://developer.apple.com/documentation/usernotifications/unnotificationinterruptionlevel/critical), [entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.usernotifications.critical-alerts)).

### Badges
- The app sets only a number: `badge` in the payload or content, or `setBadgeCount` (iOS 16+). `0` removes it ([badge](https://developer.apple.com/documentation/usernotifications/unnotificationcontent/badge), [setBadgeCount](https://developer.apple.com/documentation/usernotifications/unusernotificationcenter/setbadgecount%28_%3Awithcompletionhandler%3A%29)). iOS draws "a small, filled oval containing a number", and no API sets its colour or shape. Apple's pages we checked don't name the colour.
- Count only unread notifications, keep the count current, and remember the user can turn badges off. Setting the count to zero clears the app's notifications from Notification Center ([HIG: notifications](https://developer.apple.com/design/human-interface-guidelines/notifications)).

### Live Activities
- ActivityKit (iOS 16.1+) shows a live card on the Lock Screen and in the Dynamic Island. It is updated from the app or by ActivityKit push, and the views are built with WidgetKit and SwiftUI ([ActivityKit](https://developer.apple.com/documentation/activitykit)). Use it for events with a clear start and end, up to eight hours. The Lock Screen view can have its own background. The Dynamic Island is always black ([HIG: Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities)). That fits a check-in countdown or a live score.

---

## Side by side
| Part | Android | iOS | Expo SDK 58 |
|---|---|---|---|
| Icon | Our white silhouette, tinted | App icon, fixed | Plugin `icon` (Android) |
| Brand colour | `setColor` behind the icon | None | Plugin `color`, content `color` |
| Image | Large icon or BigPicture | Attachment (extension for push) | Push `richContent.image`: Android large icon, iOS needs an extension |
| Expanded view | Custom view in a 252 dp box | Content Extension | Android: `expo-widgets` custom notification. iOS: native target |
| Urgency | Channel importance (user can change it) | Interruption level | `setNotificationChannelAsync`, `interruptionLevel` |
| Badge | Launcher dot, `setShowBadge`, `setNumber` | Number from the app, drawn by iOS | `showBadge`, `badge`, `setBadgeCountAsync` |
| Actions | Up to 3 when expanded ([design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications)) | Up to 4 buttons ([HIG](https://developer.apple.com/design/human-interface-guidelines/notifications)) | `setNotificationCategoryAsync` |
| Live card | Live Updates (Android 16) | Live Activities | iOS only, via `expo-widgets` |

---

## Expo (`expo-notifications`, SDK 58)

### What it covers
All rows are from [Expo notifications (v58)](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/) unless another link is given.

| Need | Expo API | Notes |
|---|---|---|
| Small icon, accent, default channel | Plugin `icon`, `color`, `defaultChannel` | Build-time; needs a new native build |
| Default large icon | Plugin `largeIcon` | Leave it unset: no logo as large icon |
| Sounds, background pushes | Plugin `sounds`, `enableBackgroundRemoteNotifications` (iOS `remote-notification` mode) | |
| Channels | `setNotificationChannelAsync(id, { name, importance, showBadge, lightColor, enableLights, lockscreenVisibility, vibrationPattern, … })` | Android 8+. Without a channel, Expo makes a "Miscellaneous" one |
| Per-notification colour, count, sticky | Content `color`, `badge` (Android `setNumber`), `sticky` | |
| Badge on the app icon | `setBadgeCountAsync(n)` | iOS needs `allowBadge`. "Not all Android launchers support application badges" |
| iOS urgency | Content `interruptionLevel: 'timeSensitive'`. Push: `"interruptionLevel": "time-sensitive"` ([sending](https://docs.expo.dev/push-notifications/sending-notifications/)) | Entitlement through `ios.entitlements` |
| Action buttons, text reply | `setNotificationCategoryAsync(id, actions, options)` | iOS `previewPlaceholder` for hidden previews |
| Push image | `richContent: { image }` + `mutableContent` ([sending](https://docs.expo.dev/push-notifications/sending-notifications/)) | Android shows it as the large icon. iOS needs an extension |
| Local image | Content `attachments` | iOS only |

### What needs a config plugin, native code or another package
- **Notification Service Extension** (iOS push image, communication notifications): a native target added by a config plugin. Expo's sending guide links an example ([sending](https://docs.expo.dev/push-notifications/sending-notifications/)).
- **Notification Content Extension** (iOS expanded view): a native target. No Expo package covers it.
- **Communication notifications:** native Intents code in the extension, plus a capability. Not for ARENA.
- **Android `BigPictureStyle` or full `RemoteViews`:** native code, because `expo-notifications` builds only a large icon and BigText ([builder source](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/android/src/main/java/expo/modules/notifications/notifications/presentation/builders/ExpoNotificationBuilder.kt)). One option: `expo-widgets` `createCustomNotification` draws Android notifications from Expo UI (Jetpack Compose) components into `RemoteViews`, with collapsed, expanded and heads-up sections ([expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/)).
- **iOS Live Activities:** `expo-widgets` (`createLiveActivity`, push tokens, `frequentUpdates`, push-to-start on iOS 17.2+). It also builds Android and iOS home screen widgets. SDK 58 lists it with no alpha label (recommended `~58.0.34`). It doesn't run in Expo Go ([expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/), [SDK index](https://docs.expo.dev/versions/latest/)).
- **Android Live Updates / ProgressStyle:** no API in `expo-notifications` or `expo-widgets` docs. `expo-widgets` lists Live Activities as iOS only. This needs a native module.

### `app.json` plugin entry (when `expo-notifications` is added)
Add this to `expo.plugins` in `apps/mobile/app.json`. The icon is the 96 × 96 white Live Pin being made in `apps/mobile/assets/notification/`.
```json
[
  "expo-notifications",
  {
    "icon": "./assets/notification/icon.png",
    "color": "#22E27A",
    "defaultChannel": "games",
    "enableBackgroundRemoteNotifications": false
  }
]
```
For Time Sensitive on iOS, also add the capability to `expo.ios.entitlements` (see "Couldn't confirm" for the key).

### Channels for ARENA
| Id | Name | What | Importance | Dot | iOS level |
|---|---|---|---|---|---|
| `games` | Your games | Booked, check-in open, kick-off soon, booking changes | HIGH | Yes | Active, or Time Sensitive within the hour |
| `nearby` | Near you | A court free near you | LOW | **No** | Passive |
| `tournaments` | Tournaments | Fixtures, results | DEFAULT | Yes | Active |
| `owners` | For arena owners | Payments, late players, releases | HIGH | Yes | Active, or Time Sensitive for a late player |

Create `owners` only for owner accounts. Send a `channelId` with every push: if the channel doesn't exist on the device, the notification isn't shown, and leaving it out lands in Expo's "Default" channel, which users can see and which can't be fully deleted ([sending](https://docs.expo.dev/push-notifications/sending-notifications/)).

```ts
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const SIGNAL = '#22E27A';

export async function createArenaChannels(isOwner: boolean) {
  if (Platform.OS !== 'android') return;
  const { AndroidImportance: I } = Notifications;

  await Notifications.setNotificationChannelAsync('games', {
    name: 'Your games',
    description: 'Booked, check-in and kick-off',
    importance: I.HIGH,
    showBadge: true,
    lightColor: SIGNAL, // only on phones with a notification light
  });
  await Notifications.setNotificationChannelAsync('nearby', {
    name: 'Near you',
    description: 'Courts free near you',
    importance: I.LOW,
    showBadge: false,
  });
  await Notifications.setNotificationChannelAsync('tournaments', {
    name: 'Tournaments',
    description: 'Fixtures and results',
    importance: I.DEFAULT,
    showBadge: true,
  });
  if (isOwner) {
    await Notifications.setNotificationChannelAsync('owners', {
      name: 'For arena owners',
      description: 'Payments and late players',
      importance: I.HIGH,
      showBadge: true,
      lightColor: SIGNAL,
    });
  }
}
```

An Expo push for a confirmed booking, in the words of `en.push.lockedIn`. The title is 18 characters, well inside Android's 30-character advice ([design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications)):
```json
{
  "to": "ExponentPushToken[…]",
  "channelId": "games",
  "title": "Booked · Fri, 6\u00a0pm",
  "body": "Your slot is locked in at Ikoyi Padel. See you there",
  "richContent": { "image": "https://…/arena-photo.jpg" },
  "mutableContent": true,
  "interruptionLevel": "active",
  "badge": 1
}
```

---

## Recommendation
Ranked from what works everywhere to native-only extras.

1. **Status word first in the title.** "Booked · Fri, 6 pm", "Available at 10 am", "Live · 8 playing", "Full today": the words the app's own pills use (`en.status`, `en.push`). Neither system lets us draw the status badge in the text, so the word does that job, and it survives when Android cuts a long title. Aim for about 20 characters: beside a picture, Android's collapsed title has room for little more. Put the key fact first in the body too, because Android shows one line of it until the card is expanded. Send "7 pm" with a no-break space so the time never splits across lines. Leave the app name out ([Android guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications), [HIG](https://developer.apple.com/design/human-interface-guidelines/notifications)). This also works on Samsung Brief pop-ups, lock screens and watches.
2. **The same picture on both systems, with the status symbol in it.** The server renders the arena photo square with the status badge baked in at the top right, where the live dot sits on the pin, on a ring of Black. That picture carries the symbol; the title carries the word. Send it once as `richContent.image`. Android shows it as the large icon when `expo-notifications` draws the notification. iOS shows it as an attachment once the Notification Service Extension exists. Keep files small, under FCM's 1 MB image limit ([Firebase](https://firebase.google.com/docs/cloud-messaging/android/send-image)).
3. **Live Pin small icon with Signal green on Android.** Plugin `icon` + `color: #22E27A`, shape inside the 88 px safe square. Check it on a Pixel and a Galaxy: the system tints the icon, and One UI may draw its cards differently.
4. **The four channels, with a `channelId` on every push.** Create them before the permission prompt. Turn dots off for Near you. Don't promise a green dot on the launcher: the launcher picks the colour.
5. **iOS interruption levels and badge count.** Time Sensitive only for "starts within the hour" and "check-in open", once the capability is added. Passive for Near you. The badge counts unread items that need the player.
6. **Notification Service Extension (iOS).** The first native addition. It makes step 2 work on iOS. Add it through a config plugin.
7. **Content Extension (iOS) and BigPicture (Android).** Optional: a richer expanded card with the photo, pitch and time. Worth it only if testing shows people open notifications to check details.
8. **Live Activities (iOS, `expo-widgets`) and Live Updates (Android 16, native module)** for the check-in countdown and live games the user follows. Last, because these have the most rules to follow, and on Android there is no Expo API yet.

## What the kit shows
The phone kit's Notifications section (`apps/mobile/src/dev/kit/Notifications.tsx`, http://localhost:8081/kitchen-sink?section=notifications) draws each notification twice, an iPhone lock-screen banner above an Android shade card, at a phone's width. Exports for the team: `studio/exports/notifications-2026-12-22/`.

- **Four parts, same places.** Our icon at the start, the title (status word first), the line, the picture at the end. iOS puts its thumbnail at the end under the time; Android's 2025 template puts the large icon at the end before the expand button. That is why the symbol goes in the picture: it is the one place both systems give us at the same spot.
- **The icon is the only part that differs, and the systems decide it.** iPhone shows the app icon (Night tile, Chalk pin, Signal dot). Android shows our white pin cut out of a Signal circle.
- **Seven notifications** (copy in `en.push`): Kick-off (Booked · 7 pm, Time Sensitive), Your slot is locked in (Booked · Fri, 6 pm), A court is free near you (Available at 10 am, the Near you channel with no dot), Check-in is open (the open ring, as the ticket shows it), A tournament result (You won 3–1, a trophy photo and no symbol, because a result isn't a status), and for owners, a paid payment link (Booked · ₦11,000) and a late player (Late · 15 min, the amber alert Today uses).
- **The rule, every status:** the seven pictures and their titles: Live · Available · Booked · Full · Ask · Closed, and Late for owners.
- **Android's small icon:** the Signal circle, the white status-bar pin, and the five files in `apps/mobile/assets/notification/` (built by `packages/brand/scripts/build-notification-icon.mjs`).
- **Dots and counts:** the launcher draws Android's dot in its own colour; iOS draws the count, we set the number.
- **The systems' own parts are imitations.** They use local constants named for the OS (`IOS_IMITATION`, `ANDROID_IMITATION`) with the systems' sizes (SF Pro 15 on iPhone, Roboto 14 on Android) but are set in Sora. The Android colours are a Material You dark scheme from a green wallpaper: on a real phone they follow the wallpaper.

## Couldn't confirm
- **Pixel Launcher's and One UI Home's dot or badge colour rule.** Neither is documented. The dot section reflects AOSP Launcher3 only.
- **The current official small-icon size table.** The 24 dp / 22 dp figures come from Android's 2013 iconography guide, archived in AOSP. m3.material.io pages render only with JavaScript and couldn't be read.
- **iOS badge colour.** Apple's pages describe the shape, not the colour.
- **The Time Sensitive entitlement key.** WWDC21 says to enable the capability in Xcode, but Apple's entitlement reference doesn't list the key. Developers use `com.apple.developer.usernotifications.time-sensitive`; confirm it in Xcode when adding the capability.
- **How FCM draws a push image when FCM itself shows the notification** (app in the background) rather than `expo-notifications`. Not documented in the pages read.
- **Whether One UI 8's Now bar shows third-party Android 16 Live Updates.** Samsung's support page doesn't say.

## Sources
- Android: [About notifications](https://developer.android.com/develop/ui/compose/notifications) · [Design guide](https://developer.android.com/design/ui/mobile/guides/home-screen/notifications) · [Badges](https://developer.android.com/develop/ui/views/notifications/badges) · [Channels](https://developer.android.com/develop/ui/views/notifications/channels) · [Expanded styles](https://developer.android.com/develop/ui/views/notifications/expanded) · [Custom layouts](https://developer.android.com/develop/ui/views/notifications/custom-notification) · [Android 12 changes](https://developer.android.com/about/versions/12/behavior-changes-12#custom-notifications) · [Android 5.0 changes](https://developer.android.com/about/versions/lollipop/android-5.0-changes) · [Conversations](https://developer.android.com/develop/ui/views/notifications/conversations) · [Progress-centric](https://developer.android.com/develop/ui/views/notifications/progress-centric) · [Live updates](https://developer.android.com/develop/ui/compose/notifications/live-update) · [NotificationCompat.Builder](https://developer.android.com/reference/androidx/core/app/NotificationCompat.Builder) · [Notification.color](https://developer.android.com/reference/android/app/Notification#color) · [Screen densities](https://developer.android.com/training/multiscreen/screendensities) · [Dynamic colour](https://developer.android.com/develop/ui/views/theming/dynamic-colors)
- AOSP: [Material You](https://source.android.com/docs/core/display/material) · [Launcher3 BubbleTextView](https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/src/com/android/launcher3/BubbleTextView.java) · [Launcher3 colours, v31](https://android.googlesource.com/platform/packages/apps/Launcher3/+/refs/heads/main/res/values-v31/colors.xml) · [Launcher3 2017 dot commit](https://android.googlesource.com/platform/packages/apps/Launcher3/+/7092db02410562026da17a7b38f48025cc847de2) · [Archived iconography guide](https://android.googlesource.com/platform/frameworks/base/+/cd92588/docs/html/design/style/iconography.jd)
- Samsung: [App notifications](https://www.samsung.com/us/support/answer/ANS10002521/) · [One UI Home](https://www.samsung.com/us/support/answer/ANS10003678/) · [Edge lighting](https://www.samsung.com/us/support/answer/ANS10003383/) · [One UI 8 notifications](https://www.samsung.com/sa_en/support/mobile-devices/how-to-use-updated-notification-settings-in-samsung-one-ui-8/) · [Now bar](https://www.samsung.com/ph/support/mobile-devices/how-to-use-the-now-bar-on-the-lock-screen-of-your-samsung-galaxy-device/) · [One UI colour system](https://developer.samsung.com/one-ui/color/system.html)
- Apple: [HIG notifications](https://developer.apple.com/design/human-interface-guidelines/notifications) · [HIG managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications) · [HIG Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities) · [Communication notifications](https://developer.apple.com/documentation/usernotifications/implementing-communication-notifications) · [UNNotificationAttachment](https://developer.apple.com/documentation/usernotifications/unnotificationattachment) · [Service extension](https://developer.apple.com/documentation/usernotifications/unnotificationserviceextension) · [Modifying content](https://developer.apple.com/documentation/usernotifications/modifying-content-in-newly-delivered-notifications) · [Content extension](https://developer.apple.com/documentation/usernotificationsui/unnotificationcontentextension) · [Customizing appearance](https://developer.apple.com/documentation/usernotificationsui/customizing-the-appearance-of-notifications) · [Interruption level](https://developer.apple.com/documentation/usernotifications/unnotificationinterruptionlevel) · [Remote payload](https://developer.apple.com/documentation/usernotifications/generating-a-remote-notification) · [ActivityKit](https://developer.apple.com/documentation/activitykit) · [WWDC21 session 10091](https://developer.apple.com/videos/play/wwdc2021/10091/)
- Expo: [Notifications v58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/) · [Sending notifications](https://docs.expo.dev/push-notifications/sending-notifications/) · [Widgets v58](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/) · [App config](https://docs.expo.dev/versions/v58.0.0/config/app/) · [Plugin source](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/plugin/src/withNotificationsAndroid.ts) · [Android builder source](https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/android/src/main/java/expo/modules/notifications/notifications/presentation/builders/ExpoNotificationBuilder.kt)
- Firebase: [Send an image](https://firebase.google.com/docs/cloud-messaging/android/send-image)

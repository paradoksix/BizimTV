---
kaynak: https://developer.samsung.com/smarttv/design/media-player.html
indirilme: 2026-12-26
---

# Media Player

Traditionally, a TV is a device for watching media. Many Smart TV applications provide videos, images, and music. This chapter provides examples of basic screen layouts for convenient media players that are suitable for use on the TV.

## Playing Video

The screen for playing videos may contain the following components:

- Playing video
- Related information (title, summary, creator, keyword, and so on)
- Playing status display area (progress bar, play time, play speed, and so on)
- Control buttons

**Figure 1** provides an example of playing a video. A banner including more information about the media, the current playing status, and control buttons overlaps the video at the top. The banner disappears when the controls are not used for a certain period. The banner reappears when there is any further input.

![Figure 1: Example of a video player](../gorseller/20b528-media_player_01.jpg)

### Controlling Video Playback with the Smart Remote

Only one physical button on the Smart Remote, the PLAY/PAUSE button (![](../gorseller/49b494-play_btn.png)), can directly control media playback.

For this reason, any video player application must provide on-screen playback controls so that the users can control the playback as with a traditional remote control. The on-screen playback controls must be accessible with the SELECT and 4 navigation buttons or by using the pointing interactions with the Smart Remote.

**Table 1** illustrates the basic on-screen playback controls.

| Function | Button | Action |  |
| --- | --- | --- | --- |
| Play ![](../gorseller/95f9e3-table_06_01_toggle.png) Pause | *![](../gorseller/4da1e6-table_06_01_play.png)* *![](../gorseller/2c1d6e-table_06_01_arrow.png)* *![](../gorseller/cc1ad4-table_06_01_pause.png)*<br>Play \| Pause | Toggle between Play and Pause |  |
| Scan or Skip | ![](../gorseller/3c32fc-table_06_01_rewind.png) | Rewind | Skip back 10 seconds |
| Scan or Skip | ![](../gorseller/f801a9-table_06_01_forward.png) | Fast-Forward | Skip forward 10 seconds |
| Move | *![](../gorseller/131fc0-table_06_01_prev_nor.png)* *![](../gorseller/b09a81-table_06_01_prev_dim.png)*<br>Normal \| Dimmed | Play the previous video<br>(Dimmed when no video is available) |  |
| Move | *![](../gorseller/73e3e8-table_06_01_next_nor.png)* *![](../gorseller/c8ecc0-table_06_01_next_dim.png)*<br>Normal \| Dimmed | Play the next video<br>(Dimmed when no video is available) |  |

Table 1: Basic on-screen playback controls

The PLAY/PAUSE button works differently depending on the current playback status.

- When a video is playing, pressing the PLAY/PAUSE button pauses the video.
- When a video is paused, pressing the PLAY/PAUSE button resumes the video.
- When either action is performed, the on-screen playback controls appear and the PLAY/PAUSE button is focused on.

![Figure 2: PLAY/PAUSE button scenarios](../gorseller/8c3c52-media_player_02.png)

The LEFT, RIGHT, and SELECT buttons work differently depending on the availability of the on-screen playback controls.
When the playback controls appear on the screen, pressing the LEFT or RIGHT button selects a different item and pressing the SELECT button confirms the selection.

![Figure 3: LEFT, RIGHT, and SELECT buttons with the on-screen playback controls](../gorseller/23d53d-media_player_03.png)

When there are no playback controls on the screen, pressing the LEFT or RIGHT button skips back or forward 10 seconds. When either button is pressed, the on-screen playback controls simultaneously appear and the progress bar is focused on.

When there are no playback controls on the screen, pressing the SELECT or UP or DOWN button displays the on-screen playback controls. At this time, the PLAY/PAUSE button is focused on.

![Figure 4: LEFT, RIGHT, UP, DOWN and SELECT buttons without the on-screen playback controls](../gorseller/cfd2a3-media_player_04.png)

The on-screen playback controls disappear 5 seconds after users stop interacting with them.

### Controlling Video Playback with standard remote control

The standard remote control provides various physical buttons to control playback.

**Table 2** illustrates the basic playback controls on a standard remote control.

| Function | Button | Action |  |
| --- | --- | --- | --- |
| Play | ![](../gorseller/4da1e6-table_06_01_play.png) | Play |  |
| Pause | ![](../gorseller/cc1ad4-table_06_01_pause.png) | Pause |  |
| Scan or Skip | ![](../gorseller/3c32fc-table_06_01_rewind.png) | Rewind | Skip back 10 seconds |
| Scan or Skip | ![](../gorseller/f801a9-table_06_01_forward.png) | Fast-Forward | Skip forward 10 seconds |
| Move | ![](../gorseller/131fc0-table_06_01_prev_nor.png) | Play the previous video<br>(No response when no video is available) |  |
| Move | ![](../gorseller/73e3e8-table_06_01_next_nor.png) | Play the next video<br>(No response when no video is available) |  |

Table 2: Basic playback controls on a standard remote control

When any physical button is pressed, the on-screen playback controls appear and the control button that corresponds to the pressed button is focused on.

![Figure 5: Example of playback controls on a standard remote control](../gorseller/89efc9-media_player_05.png)

## Viewing Pictures

The screen for viewing pictures may contain the following components:

- Area for displaying pictures (full screen)
- Related information (title, date, keyword, and so on)
- Buttons such as zoom-in/zoom-out, rotate, previous/next picture, slideshow, and so on

**Figure 6** shows an example of viewing pictures.

![Figure 6: Example of a picture viewer](../gorseller/f3eca4-media_player_06.jpg)

## Playing Music

The screen for playing music may contain the following components:

- Playing music
- Related information (title, creator, keyword, and so on)
- Playing status display area (progress bar, play time, play speed, and so on)
- Control buttons
- Playlist

**Figure 7** is an example of playing music.

![Figure 7: Example of a music player](../gorseller/22f82c-media_player_07.png)

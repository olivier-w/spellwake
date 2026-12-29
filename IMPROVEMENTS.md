# Spellwake changes

## Board controls

1. Use Tab to reach the board. A ring shows the active tile.
2. Move the cursor with the arrow keys without changing the path.
3. Use Home or End to reach either end of a row.
4. Press Space to link the selected tile. You can select diagonal neighbors.
5. Press Enter to cast. An incomplete first group stays selected for correction.
6. Press Backspace to remove one link and return to the previous tile.
7. Press Escape to cancel a path without spending a move or a charge.
8. Press H to put the cursor on the first tile of a hint.
9. Press U to undo a cast while the board has focus.
10. Start each cat puzzle with the keyboard cursor on the cat.

## Board information for screen readers

11. Read the row, column and relic name of a tile.
12. Identify the charm on a tile by name.
13. Distinguish crates, chained crates and ice blocks before starting a path.
14. Locate pearls, clouds, fireflies, lanterns and marked squares.
15. Check whether a vine still has thorns or a crystal has a crack.
16. Identify numbered keys and locks. Check which locks still need keys.
17. Locate the active flag, aim targets and guardian target.
18. Check cat terrain, gate status and the number of fish left on a path.
19. Hear the next spell symbol or the items left in each basket.
20. Hear guardian health, attack timing, counter, armor and symbol requirements.

## Hints and cast feedback

21. The wand can suggest a closed loop outside a rune puzzle.
22. It can find three groups on a pairs level.
23. It can suggest chains long enough to charge the next cast.
24. It can search for longer star chains, including nine links at Dawn.
25. It gives credit for opening keys before a lock can score.
26. It favors a winning cast over a nonwinning setup.
27. It favors a gold star when comparing winning casts.
28. On the last untimed move, it gives priority to extra moves if it cannot win.
29. It limits the search at each starting tile to avoid long delays on dense boards.
30. It gives the full sequence of hint coordinates to screen readers.

## Time and interruptions

31. The clock shows a play symbol while stopped and a pause symbol while running.
32. Start the clock directly from its button.
33. Press P on the board to start or pause the clock.
34. Resume from the pause dialog without having to start a new drag.
35. Closing the book, map or manor leaves the clock stopped until the player resumes.
36. The clock stops polling while paused.
37. The clock starts a fresh time measurement after a cast animation.
38. Screen readers can check the remaining time on the clock button.
39. Screen readers receive warnings at 15, 10 and 5 seconds.
40. Restart from the pause dialog requires confirmation. Keep playing is the first choice.

## Saving and recovery

41. Preserve unreadable save data in a recovery entry before writing a replacement.
42. Block writes when the original save cannot be read from browser storage.
43. Warn the player if the device cannot save. Retry on the next save.
44. A stale tab checks for a newer save before writing.
45. If the active board is damaged, resume a valid stored tower when available.
46. Isolate invalid tower checkpoints so other towers can still load.
47. Keep the usable undo history after the last damaged or mismatched entry.
48. Remove duplicate collection entries while preserving the order of garden rewards.
49. Keep valid room placements when a room contains an invalid or duplicated item.
50. Restore saved reward names from the game catalog before displaying a win.

## World map

51. Jump to the next unlit tower from the chapter list.
52. Jump to the next missing gold star from the chapter list.
53. Compare gold stars and completed towers for each chapter.
54. Return to the last selected tower when revisiting a chapter in the same map session.
55. Use 1 through 5 to select a tower in the current chapter.
56. Use Up and Down to select adjacent levels across chapter boundaries.
57. Use Home and End to reach the first or last tower.
58. Use arrows, Home and End to navigate the chapter list.
59. A swipe suppresses the accidental button click that can follow it.
60. The map identifies a timed game in progress even before the first cast.

## Relics and manor

61. The relic shelf remembers its selected item during a visit.
62. Move through the relic grid with the arrow keys and cross shelf boundaries.
63. Use Page Up and Page Down to change relic shelves.
64. Tab passes through one selected relic instead of all 16 shelf buttons.
65. Screen readers can check the shelf number and the number of collected pieces.
66. A vertical drag or interrupted multi-touch gesture no longer turns a relic shelf.
67. Turn and tilt the manor with the arrow keys. Pan when zoomed in.
68. Use plus, minus and zero to zoom or reset the manor camera.
69. Use Page Up and Page Down to move between rooms or grounds.
70. The manor leaves browser zoom gestures available and accounts for wheel units.

## Manor and rewards

71. A drag released without a final movement event no longer activates a room object.
72. Escape restores focus to the control that hides the manor interface.
73. Repeated room, grounds and decoration actions retain keyboard focus.
74. Room controls report the key cost or the number of furnished spots.
75. Furniture choices identify the room that contains a piece.
76. The grounds color control identifies the next color before a change.
77. Rotate a victory reward with the arrow keys. Home resets its rotation.
78. Turn the hourglass or pet the cat on the retry screen with the keyboard.
79. A second pointer can no longer interrupt rotation of the result model.
80. The level journal shows the gold star condition before play.

## Progress and play information

81. Open Progress in the spellbook to check the night number and total towers lit.
82. Check the number of completed chapters and defeated guardians during a run.
83. Compare gold stars for the current chapter and the whole night.
84. Check permanent trail, relic, treasure, cat and grounds totals in one place.
85. Inspect a locked trail color to check progress toward its three stars.
86. Open Keyboard in the spellbook to look up controls and return to the board.
87. Starting a cat path on the wrong tile now identifies the required starting point.
88. Tapping a chained crate explains the two hits it needs.
89. A new pearl wave announces its arrival.
90. The five-link charm award at Briar now uses the correct feedback threshold.

## Reliability and input

91. Cancel an unfinished drag when the window loses focus, including on untimed levels.
92. Cancel a path on a window resize to prevent links at old screen coordinates.
93. Use intermediate pointer samples to follow fast turns between display frames.
94. Ignore secondary touches when starting a board path.
95. Report a WebGL startup failure and offer a reload.
96. Redraw the board when the browser restores its graphics context.
97. Recover from a closed audio context and keep play available if audio setup fails.
98. Load the live game if the offline cache cannot open.
99. Keep partial or redirected responses from replacing the cached game.
100. Preserve the server response if an offline cache lookup also fails.

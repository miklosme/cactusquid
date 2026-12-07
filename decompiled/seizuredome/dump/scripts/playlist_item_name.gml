/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
Argument0 = REAL - A playlist id
Argument1 = REAL - The slot to pull the filename from
===
Return = STRING - Filename stored in the selected slot
===
//Com:
      When you want to pick the display name for an item, then this should be
      called.
      
      You supply the slot you want to pull the name from.  If you specify
      a slot not in the playlist, it will return "" (blank).
*/
if (!instance_exists(argument0)) { return ""; };
if (argument1 < 0 or argument1 >= argument0.playlistNum) { return ""; };
return argument0.playlistName[argument1];

/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
Argument0 = REAL - A playlist id
Argument1 = REAL - The slot to remove
Argument2 = REAL - Resize (1) or not (0)
===
Return = REAL - Successful (1) or Failure (0)
===
//Com:
      This is used to remove a file from the playlist.
      
      Argument2 should be set if you want the script to automatically
      resize the playlist when removing an item.  Example, in a media
      player, the playlist removes the slot and moves all songs below the
      removed item up to fill in the gap.  Setting this to 0 will not fill
      in the slot, leaving a gap.
*/
if (!instance_exists(argument0)) { return 0; };
if (argument1 >= argument0.playlistNum) { return 0; };
argument0.playlistFile[argument1] = "";
argument0.playlistName[argument1] = "";
argument0.playlistNum -= 1;
if (argument2) {
   for (i = argument1; i < argument0.playlistNum; i += 1) {
       argument0.playlistFile[i] = argument0.playlistFile[i+1];
       argument0.playlistFile[i] = argument0.playlistFile[i+1];
   };
};
return 1;

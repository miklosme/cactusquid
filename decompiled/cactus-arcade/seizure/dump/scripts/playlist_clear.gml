/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
Argument0 = REAL - A playlist id
===
Return = REAL - Successful (1) or Failure (0)
===
//Com:
      This is used to clear the entire playlist.  Note, that this does NOT
      delete the playlist, it only removes all it's current entries.
*/
if (!instance_exists(argument0)) { return 0; };
for (i = 0; i < argument0.playlistNum; i += 1) {
    argument0.playlistFile[i] = "";
    argument0.playlistName[i] = "";
};
argument0.playlistNum = 0;
return 1;

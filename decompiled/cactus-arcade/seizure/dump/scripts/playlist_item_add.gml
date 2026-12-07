/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
Argument0 = REAL - A playlist id
Argument1 = STRING - The filename of a file to add
Argument2 = STRING - The 'display name' which is matched with the filename
Argument3 = REAL - The slot to place playlist (or -1 to add to end)
===
Return = REAL - Successful (1) or Failure (0)
===
//Com:
      Use this function to add (or load) a filename into the playlist.
      
      Argument1 is the filename to load.  (make sure to include path)
      
      Argument2 is optional, it allows you to set a 'display name' for
      the indicated file.  If you leave this argument blank "" then the
      filename is used.
      
      Argument3 is optional, it allows you to manually place a song onto the
      playlist at a specific slot.  If you pass a -1, the script will
      automatically place the file at the end of the playlist.
*/
if (!instance_exists(argument0)) { return 0; };
if (!file_exists(argument1)) { return 0; };
if (argument2 = "") { argument2 = filename_name(argument1); };
if (argument3 < 0) { argument3 = argument0.playlistNum; };
argument0.playlistFile[argument3] = argument1;
argument0.playlistName[argument3] = argument2;
if (argument3 >= argument0.playlistNum) { argument0.playlistNum = argument3 + 1; };
return 1;

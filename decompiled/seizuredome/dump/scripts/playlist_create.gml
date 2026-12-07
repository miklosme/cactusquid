/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
No Arguments
===
Return = REAL - A playlist id to the created playlist
===
//Com:
      This is used to create a playlist.  The returned value is the index to
      the created playlist and must be used in all other calls.
      
      This script must be called first for obvious reasons.
*/
var playlist; playlist = object_add();
object_set_persistent(playlist,1);
object_set_visible(playlist,0);

var value; value = instance_create(0,0,playlist);
value.playlistFile[0] = "";
value.playlistName[0] = "";
value.playlistNum = 0;
value.playlist = playlist;

return value;

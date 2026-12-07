/*Shaltif's Playlist Scripts
--Brandon Rohrer © 2005-2006
============================
Argument0 = REAL - A playlist id to destroy
===
Return = REAL - Successful (1) or Failed (0)
===
//Com:
      This is used to destroy a playlist.  Once a playlist is destroyed, it's
      id cannot be used.  A playlist is automatically cleared from memory when
      removed.
*/
if (!instance_exists(argument0)) { return 0; };

var playlist; playlist = argument0.playlist;
with (argument0) { instance_destroy(); };

object_delete(playlist);

return 1;

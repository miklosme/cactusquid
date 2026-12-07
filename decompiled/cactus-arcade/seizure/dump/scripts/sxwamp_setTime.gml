/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_setTime(milliseconds);
===
argument0 = REAL - The position to set the current song.
===
return = NULL
===
//Com:
      Lets you set the position of a song.  Some input plugins don't support
      this feature fully.  Also, the unit is usually milliseconds, but not
      always (depending on plugin).
*/
return external_call(sxms.dll_sxwamp_setTime,argument0);

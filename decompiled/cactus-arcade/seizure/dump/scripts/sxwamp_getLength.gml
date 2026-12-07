/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_getLength();
===
No Arguments
===
return = REAL - The length of the current song.
===
//Com:
      The unit of the length depends on the input plugin.  Most of the time
      this is in milliseconds, but not always.
*/
return external_call(sxms.dll_sxwamp_getLength);

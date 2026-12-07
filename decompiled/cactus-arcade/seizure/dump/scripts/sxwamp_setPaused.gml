/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_setPaused(pause);
===
argument0 = REAL - Whether to pause (1) or unpause (0).
===
return = NULL
===
//Com:
      Allows you to pause or unpause the currently playing audio.
*/
return external_call(sxms.dll_sxwamp_setPaused,argument0);

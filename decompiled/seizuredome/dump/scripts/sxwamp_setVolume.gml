/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_setVolume(vol);
===
argument0 = REAL - The volume of a song (0 - 255)
===
return = NULL
===
//Com:
      Allows you to set the current volume.  0 is mute while 255 is full.
*/
return external_call(sxms.dll_sxwamp_setVolume,argument0);

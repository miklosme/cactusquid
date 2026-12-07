/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getVolume(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The channel's volume, or -1 if failure.
===
//Com:
      This will return the current channel's volume, it will be from 0.0 to 1.0
*/
return external_call(sxms.dll_sxfmod_channel_getVolume,argument0);

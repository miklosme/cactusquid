/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_isPlaying(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - Whether is playing (1) or not (0), or -1 if failure.
===
//Com:
      This returns whether the selected channel is currently playing any
      audio or not.
*/
return external_call(sxms.dll_sxfmod_channel_isPlaying,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_getPitch(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - The pitch (0.0 to 10.0) or -1 if failure
===
//Com:
      Returns the current pitch setting for the channel group.
*/
return external_call(sxms.dll_sxfmod_channelGroup_getPitch,argument0);

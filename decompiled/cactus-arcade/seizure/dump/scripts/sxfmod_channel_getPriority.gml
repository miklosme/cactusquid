/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getPriority(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The channels' priority, or -1 if failure.
===
//Com:
      Returns a channel's priority.
*/
return external_call(sxms.dll_sxfmod_channel_getPriority,argument0);

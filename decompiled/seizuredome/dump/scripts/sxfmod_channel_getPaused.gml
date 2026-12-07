/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getPaused(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The pause state for the channel, or -1 if failure.
===
//Com:
      Returns the channel's current pause state
*/
return external_call(sxms.dll_sxfmod_channel_getPaused,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setChannelGroup(channel,group);
===
argument0 = REAL - A channel handle
argument1 = REAL - The handle to a channel group
===
return = REAL - 1 Successful, or 0 if failure
===
//Com:
      Sets the current channel into a channel group
*/
return external_call(sxms.dll_sxfmod_channel_setChannelGroup,argument0,argument1);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_stop(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Stops all channels in the current channel group.
*/
return external_call(sxms.dll_sxfmod_channelGroup_stop,argument0);

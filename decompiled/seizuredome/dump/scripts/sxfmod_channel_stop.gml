/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_stop(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - Whether successful (1) of failed (0)
===
//Com:
      Use this to stop any audio on the specified channel.
*/
return external_call(sxms.dll_sxfmod_channel_stop,argument0);

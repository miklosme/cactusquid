/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setMode(channel,sxms.FMOD_);
===
argument0 = REAL - A channel handle
argument1 = REAL - The mode(s) to set:  FMOD_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is used to set mode types to the specified channel.  You can
      send multiple at a time by using the | symbol.
*/
return external_call(sxms.dll_sxfmod_channel_setMode,argument0,argument1);

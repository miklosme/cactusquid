/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_addDSP(channel,DSPIndex);
===
argument0 = REAL - A channel handle
argument1 = REAL - A DSP index to attach to channel
===
return = REAL - Successful (1) or failure (0)
===
//Com:
      This function is used to attach a created DSP onto a channel.
*/
return external_call(sxms.dll_sxfmod_channel_addDSP,argument0,argument1);

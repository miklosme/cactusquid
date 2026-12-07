/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setPriority(channel,pri);
===
argument0 = REAL - A channel handle
argument1 = REAL - The channel's priority (0-256)
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to set a channels priority. A 0 has more priority than a 256.
*/
return external_call(sxms.dll_sxfmod_channel_setPriority,argument0,argument1);

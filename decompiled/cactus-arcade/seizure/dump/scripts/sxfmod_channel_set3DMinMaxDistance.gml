/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_set3DMinMaxDistance(channel,min,max);
===
argument0 = REAL - A channel handle
argument1 = REAL - The min value
argument2 = REAL - The max value
===
return = REAL - Whether successful (1) or failure (0).
===
//Com:
      Sets a minimum and maximum audible distance for a channel.
*/
return external_call(sxms.dll_sxfmod_channel_set3DMinMaxDistance,argument0,argument1,argument2);

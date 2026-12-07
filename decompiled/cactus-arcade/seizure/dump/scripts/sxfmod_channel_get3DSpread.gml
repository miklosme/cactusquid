/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_get3DSpread();
===
argument0 = REAL - A channel handle
===
return = REAL - The amount of angle from 0.0 to 360.0
===
//Com:
      Get the amount of spread on a channel.
*/
return external_call(sxms.dll_sxfmod_channel_get3DSpread,argument0);

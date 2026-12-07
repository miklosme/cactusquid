/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setPan(channel,pan);
===
argument0 = REAL - A channel handle
argument1 = REAL - The pan setting
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Full left is -1.0, center is 0.0 and full right is 1.0.
*/
return external_call(sxms.dll_sxfmod_channel_setPan,argument0,argument1);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setVolume(channel,vol);
===
argument0 = REAL - A channel handle
argument1 = REAL - The volume of the channel (0.0 to 1.0)
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to set a channels volume.  The value is as a percent, or
      0.0 to 1.0 with 1.0 being full volume.
*/
return external_call(sxms.dll_sxfmod_channel_setVolume,argument0,argument1);

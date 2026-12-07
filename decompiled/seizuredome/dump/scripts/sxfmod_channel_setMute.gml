/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setMute(channel,mute);
===
argument0 = REAL - A channel handle
argument1 = REAL - Whether to mute (1) or unmute (0)
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      Allows you to mute or unmute a channel.
*/
return external_call(sxms.dll_sxfmod_channel_setMute,argument0,argument1);

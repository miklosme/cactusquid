/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setPaused(channel,pause);
===
argument0 = REAL - A channel handle
argument1 = REAL - Whether to pause (1) or unpause (0)
===
return = REAL - Whether successful (1) of failed (0)
===
//Com:
      Set the channels pause state.
*/
return external_call(sxms.dll_sxfmod_channel_setPaused,argument0,argument1);

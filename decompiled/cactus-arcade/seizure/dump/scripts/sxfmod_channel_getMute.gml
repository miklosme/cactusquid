/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getMute(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - Whether muted (1) or not (0), or -1 if failure.
===
//Com:
      Collects the mute state for the selected channel
*/
return external_call(sxms.dll_sxfmod_channel_getMute,argument0);

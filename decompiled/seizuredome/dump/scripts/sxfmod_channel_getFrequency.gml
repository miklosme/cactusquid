/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getFrequency(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The channel's frequency, or 0 if failure.
===
//Com:
      The returned value is in (Hz).
*/
return external_call(sxms.dll_sxfmod_channel_getFrequency,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getPan(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The pan setting for the channel, or -2 if failure.
===
//Com:
      Full left is -1.0, center is 0.0 and full right is 1.0.
*/
return external_call(sxms.dll_sxfmod_channel_getPan,argument0);

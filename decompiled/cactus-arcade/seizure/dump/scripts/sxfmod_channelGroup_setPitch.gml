/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_setPitch(group,pitch);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The pitch to set (0.0 to 10.0)
===
return = REAL - Successful (1) or Failed (0)
===
//Com:
      This does not overwrite individual channel frequencies.  It only scales
      them according to the channel group's pitch. 
*/
return external_call(sxms.dll_sxfmod_channelGroup_setPitch,argument0,argument1);

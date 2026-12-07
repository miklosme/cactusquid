/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_overridePan(group,pan);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The pan setting. (-1.0 to 1.0)
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the pan setting on all channels in the group.
      Negative values are left, positive are right.
*/
return external_call(sxms.dll_sxfmod_channelGroup_overridePan,argument0,argument1);

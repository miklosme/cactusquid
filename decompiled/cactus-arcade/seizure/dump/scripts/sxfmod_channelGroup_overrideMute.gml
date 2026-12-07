/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_overrideMute(group,mute);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The mute setting. (0 or 1)
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the mute setting on all channels in the group. 
*/
return external_call(sxms.dll_sxfmod_channelGroup_overrideMute,argument0,argument1);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_setVolume(group,vol);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The volume to set (0.0 to 1.0)
===
return = REAL - 1 Successful, or 0 if failure
===
//Com:
      This does not overwrite the individual channel volume settings.  It
      scales them according to the channel group's volume.
*/
return external_call(sxms.dll_sxfmod_channelGroup_setVolume,argument0,argument1);

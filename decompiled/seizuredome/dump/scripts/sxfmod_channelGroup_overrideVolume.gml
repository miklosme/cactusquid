/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_overrideVolume(group,vol);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The volume setting (0.0 to 1.0)
===
return = REAL - Successful (1) of failed (0)
===
//Com:
      Sets the volume setting on all channels in the group.
      This will modify the individual channel volume settings.  If you want
      a more "master volume" control, use sxfmod_channelGroup_setVolume() 
*/
return external_call(sxms.dll_sxfmod_channelGroup_overrideVolume,argument0,argument1);

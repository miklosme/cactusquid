/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_getVolume(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - The volume (0.0 to 1.0) or -1 if failure.
===
//Com:
      Gets the current volume setting for the channelGroup.
*/
return external_call(sxms.dll_sxfmod_channelGroup_getVolume,argument0);

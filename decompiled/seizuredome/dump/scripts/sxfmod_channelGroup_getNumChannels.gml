/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_getNumChannels(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - The number of channels in the group, or -1 if failure
===
//Com:
      This returns the number of channels inside the group.
*/
return external_call(sxms.dll_sxfmod_channelGroup_getNumChannels,argument0);

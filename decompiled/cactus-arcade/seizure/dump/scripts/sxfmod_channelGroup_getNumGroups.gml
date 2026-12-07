/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_getNumGroups(group);
===
argument0 = REAL - A channel group handle
===
return = REAL - The number of child groups, or -1 if failure
===
//Com:
      This returns the number of child groups inside a parent group.
*/
return external_call(sxms.dll_sxfmod_channelGroup_getNumGroups,argument0);

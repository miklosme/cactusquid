/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_addDSP(group,DSPindex);
===
argument0 = REAL - A channel group handle
argument1 = REAL - A DSP handle to place onto the channel group
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      Use this function to attach a DSP onto a channel group.
*/
return external_call(sxms.dll_sxfmod_channelGroup_addDSP,argument0,argument1);

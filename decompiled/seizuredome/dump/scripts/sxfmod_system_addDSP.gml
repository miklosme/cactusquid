/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_addDSP(DSPIndex);
===
argument0 = REAL - The index of a DSP to add
===
return = REAL - Successful (1) or Failure (0)
===
//Com:
      This function attaches a DSP to the entire system.
      
      All output will be effected, if you want just a single channel
      to be effected, use sxfmod_channel_addDSP()
*/
return external_call(sxms.dll_sxfmod_system_addDSP,argument0);

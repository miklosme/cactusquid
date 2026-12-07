/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_setActive(dsp,active);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - The Active setting (0 or 1)
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      This function is used to set the active state of a DSP.
      
      When you attach a DSP to a channel or system, it doesn't initially start
      active (or the channel/system will play as if it's turned off) so make
      sure to activate.
      
      If you need to deactivate a DSP (without actually having to remove it)
      then you can use this function as well. 
*/
return external_call(sxms.dll_sxfmod_dsp_setActive,argument0,argument1);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getDefaults(dsp,returnType);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - Type of information to return (0 to 3)
===
return = REAL - Depends on argument1, -1 on error
===
//Com:
      Returns information about default settings on a DSP.  The information
      returned depends on argument1.
      0 - Frequency
      1 - Volume
      2 - Panning
      3 - Priority
*/
return external_call(sxms.dll_sxfmod_dsp_getDefaults,argument0,argument1);

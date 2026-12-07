/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getNumInputs(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - The number of inputs or -1 if failure
===
//Com:
      Returns the number of inputs currently associated to the DSP.
      
      This should be used before using the other DSP functions which require
      a DSP input number. 
*/
return external_call(sxms.dll_sxfmod_dsp_getNumInputs,argument0);

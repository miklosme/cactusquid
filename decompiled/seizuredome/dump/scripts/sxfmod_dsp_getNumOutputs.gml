/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getNumOutputs(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - The number of outputs or -1 if failure
===
//Com:
      Returns the number of outputs currently associated to the DSP. 
*/
return external_call(sxms.dll_sxfmod_dsp_getNumOutputs,argument0);

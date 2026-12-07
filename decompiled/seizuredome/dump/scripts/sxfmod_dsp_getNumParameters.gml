/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getNumParameters(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - The number of avaliable parameters, or -1 if failure
===
//Com:
       This should be used before the other parameter functions.  This is used
       to get the total number of parameters avaliable.
*/
return external_call(sxms.dll_sxfmod_dsp_getNumParameters,argument0);

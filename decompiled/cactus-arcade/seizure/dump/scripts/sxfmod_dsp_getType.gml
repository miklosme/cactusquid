/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getType(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - A FMOD_DSP_TYPE_
===
//Com:
      This can be used to get the type of DSP unit
*/
return external_call(sxms.dll_sxfmod_dsp_getType,argument0);

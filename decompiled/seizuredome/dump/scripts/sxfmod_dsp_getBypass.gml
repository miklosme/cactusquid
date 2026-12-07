/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getBypass(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - Whether bypass is enabled (1) or not (0), -1 if error
===
//Com:
       This function returns the bypass setting on a DSP. 
*/
return external_call(sxms.dll_sxfmod_dsp_getBypass,argument0);

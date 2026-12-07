/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_reset(dsp);
===
argument0 = REAL - A DSP index handle
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
       Used to clear the DSP's internal buffers and return the DSP back to
       it's "initial" state. 
*/
return external_call(sxms.dll_sxfmod_dsp_reset,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getParameter(dsp,parameter);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - A Parameter index to pull from
===
return = REAL - The value from the indicated parameter
===
//Com:
       Used to get the value of the specified parameter. 
*/
return external_call(sxms.dll_sxfmod_dsp_getParameter,argument0,argument1);

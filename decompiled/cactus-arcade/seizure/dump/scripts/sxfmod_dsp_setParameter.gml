/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_setParameter(dsp,parameter,value);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - A Parameter index to adjust
argument2 = REAL - The value to set for the parameter
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
       This function is used to change set parameters of a DSP.  Use
       sxfmod_dsp_getNumParameters() to get the number avaliable, and use
       sxfmod_dsp_getParameterInfo() for more information on what each
       parameter does.
       
       The value range for argument2 depends on the parameter being adjusted.
*/
return external_call(sxms.dll_sxfmod_dsp_setParameter,argument0,argument1,argument2);

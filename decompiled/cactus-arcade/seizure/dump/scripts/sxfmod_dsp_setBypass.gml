/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_setBypass(dsp,bypass);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - The bypass setting (0 or 1)
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      This function sets the bypass setting for the DSP.
      
      This is used to toggle whether the DSP should process the data coming
      into it or not.  The audio data will still go thru the DSP, but will
      not show any changes by the DSP.
*/
return external_call(sxms.dll_sxfmod_dsp_setBypass,argument0,argument1);

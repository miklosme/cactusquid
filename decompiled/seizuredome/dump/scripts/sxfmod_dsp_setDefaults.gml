/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_setDefaults(dsp,freq,vol,pan,priority);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - Frequency
argument2 = REAL - Volume (0.0 to 1.0)
argument3 = REAL - Panning (-1.0 to 1.0)
argument4 = REAL - Priority (0 to 255)
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      This is used to set "default" settings to a DSP.  These include
      frequency, volume, panning and priority.  Mainly used if your DSP
      is generating it's own sound.
*/
return external_call(sxms.dll_sxfmod_dsp_setDefaults,argument0,argument1,argument2,argument3,argument4);

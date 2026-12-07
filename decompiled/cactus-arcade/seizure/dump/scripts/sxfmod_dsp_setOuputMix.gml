/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_setOutputMix(dsp,output,vol);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - The output number to set volume for
argument2 = REAL - The volume amount (0.0 to 1.0)
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      Used to set the volume of the specified output for the selected DSP.
*/
return external_call(sxms.dll_sxfmod_dsp_setOutputMix,argument0,argument1,argument2);

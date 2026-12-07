/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getOutputMix(dsp,output);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - The output number to get volume of
===
return = REAL - The volume amount or -1 if failure
===
//Com:
      Gets the volume setting for the indicated output.  The value range is
      from 0.0 (silent) to 1.0 (full)
*/
return external_call(sxms.dll_sxfmod_dsp_getOutputMix,argument0,argument1);

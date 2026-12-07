/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_release(dsp);
===
argument0 = REAL - A DSP index handle
===
return = Whether successful (1) or failure (0)
===
//Com:
      Use this function to release (delete) a DSP.  It is recommended that
      you detach (or are not using) the DSP before releasing.  This will
      automatically clean up the used memory.
*/
return external_call(sxms.dll_sxfmod_dsp_release,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_remove(dsp);
===
argument0 = REAL - A DSP index handle
===
return = Whether successful (1) or failure (0)
===
//Com:
      Call this to remove the attached DSP from the system or channel.
      
      If you used channel_addDSP or system_addDSP, then this is the function
      you would use to remove it.
      
      Note, this does NOT delete/clear the DSP, use sxfmod_dsp_release()
      for that.
*/
return external_call(sxms.dll_sxfmod_dsp_remove,argument0);

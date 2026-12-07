/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setOutput(sxms.FMOD_OUTPUTTYPE_);
===
argument0 = REAL - The output type to use:  FMOD_OUTPUTTYPE_
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      By default, sxfmod_system_init() autodetects the best choice.  You
      only need to call this if you want to force a selection, like
      WAVWRITER.
      
      FMOD_OUTPUTTYPE_UNKNOWN cannot be used for this function.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setOutput,argument0);

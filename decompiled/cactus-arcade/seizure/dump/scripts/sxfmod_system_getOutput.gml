/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getOutput();
===
No Arguments
===
return = REAL - The current output device, -1 if failed
===
//Com:
      This returns a numerical value of the current output device.
      The following are valid returns:
          FMOD_OUTPUTTYPE_UNKNOWN
          FMOD_OUTPUTTYPE_NOSOUND
          FMOD_OUTPUTTYPE_WAVWRITER
          FMOD_OUTPUTTYPE_DSOUND
          FMOD_OUTPUTTYPE_WINMM
          FMOD_OUTPUTTYPE_ASIO
*/
return external_call(sxms.dll_sxfmod_system_getOutput);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getVersion();
===
No Arguments
===
return = REAL - Returns the current version of FMOD being used.
===
//Com:
      This returns the current FMOD version being used (in decimal form).
      
      Try to make sure your using the correct scripts with the correct
      FMOD Ex DLL version.
*/
return external_call(sxms.dll_sxfmod_system_getVersion);

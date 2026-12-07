/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getDriver();
===
No Arguments
===
return = REAL - The index of the current driver, or -1 if failed
===
//Com:
      Used to get the currently set driver for output.
*/
return external_call(sxms.dll_sxfmod_system_getDriver);

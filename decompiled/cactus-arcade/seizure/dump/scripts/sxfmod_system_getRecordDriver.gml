/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getRecordDriver();
===
No Arguments
===
return = REAL - The index of current recording driver, or -1 if failure
===
//Com:
      This returns the current recording driver in use.  You should use
      sxfmod_system_getRecordNumDrivers() before this one.
*/
return external_call(sxms.dll_sxfmod_system_getRecordDriver);

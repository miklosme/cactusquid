/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getrecordDriverName(driverIndex);
===
argument0 = REAL - The index of a recording driver.
===
return = STRING - The name of the driver, or "" (blank) if failure.
===
//Com:
      This returns the name of the selected driver.  You should use
      sxfmod_system_getRecordNumDrivers() before using this function.
*/
return external_call(sxms.dll_sxfmod_system_getRecordDriverName,argument0);

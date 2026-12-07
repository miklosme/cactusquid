/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getDriverName(driverIndex);
===
argument0 = REAL - The number or index of a driver
===
return = STRING - The string containing the name, or "" (blank) if failed
===
//Com:
      Make sure to use sxfmod_system_getNumDrivers() first.
*/
return external_call(sxms.dll_sxfmod_system_getDriverName,argument0);

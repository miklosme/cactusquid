/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setRecordDriver(driverIndex);
===
argument0 = REAL - The index of a recording driver
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use this to set what the recording driver is.  You should use
      sxfmod_system_getRecordNumDrivers() before using this one.
*/
return external_call(sxms.dll_sxfmod_system_setRecordDriver,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setDriver(driverIndex);
===
argument0 = REAL - The index of a driver
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Use sxfmod_system_getNumDrivers() first before selecting a driver.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setDriver,argument0);

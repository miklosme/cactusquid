/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getNumDrivers();
===
No Arguments
===
return = REAL - The number of drivers, or -1 if failed
===
//Com:
      Use this before selecting a driver (if you plan to select one).  As this
      will updated the internal enumerated list.
      (Basically, assigning each driver with a number value for referencing)
*/
return external_call(sxms.dll_sxfmod_system_getNumDrivers);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getRecordNumDrivers();
===
No Arguments
===
return = REAL - The number of recording drivers, or -1 if failure
===
//Com:
      Returns the total number of avaliable recording drivers.
*/
return external_call(sxms.dll_sxfmod_system_getRecordNumDrivers);

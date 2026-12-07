/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getNumCDROMDrives();
===
No Arguments
===
return = REAL - The number of CDROM drives available, or -1 if failure
===
//Com:
      Returns the number of CDROM drives.
*/
return external_call(sxms.dll_sxfmod_system_getNumCDROMDrives);

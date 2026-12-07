/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getCDROMDriveName(driveIndex,returnType);
===
argument0 = REAL - The number index of the drive
argument1 = REAL - The type of returned information
            0    - The name of the CDROM drive
            1    - The SCSI address of the drive
            2    - The name of the physical device
===
return = STRING - Depends on argument1, or -1 if failure
===
//Com:
      This can be used to get various data about a CDROM drive.  Including
      its name, SCSI address and physical device name.
      
      The physical device name is usually a string that was defined by the
      manufacturer.  It contians the vendor ID, product ID and version
      number.
      
      Before using this function, use sxfmod_system_getNumCDROMDrives().
      This is so you don't try to pick a non-existant drive.
*/
return external_call(sxms.dll_sxfmod_system_getCDROMDriveName,argument0,argument1);

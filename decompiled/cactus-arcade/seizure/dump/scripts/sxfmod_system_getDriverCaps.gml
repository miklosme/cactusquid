/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getDriverCaps(driverIndex,returnType);
===
argument0 = REAL - The number or index of a driver
argument1 = REAL - The type of returned information (0-3)
            0    - Capabilites of the driver:  FMOD_CAPS_
            1    - Minimum frequency
            2    - Maximum frequency
            3    - The current SpeakerMode:  FMOD_SPEAKERMODE_
===
return = REAL - Depends on argument1, -1 if failure
===
//Com:
      Since a driver can have multiple capabilites, you will need to check
      using the bitwise 'AND' operator for the return.
      
      Ex:  if (sxfmod_system_getDriver(0,0) & FMOD_CAPS_HARDWARE) { }
      
      That would check to see if the driver has hardware support.
*/
return external_call(sxms.dll_sxfmod_system_getDriverCaps,argument0,argument1);

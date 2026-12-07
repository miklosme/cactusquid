/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getHardwareChannels(returnType);
===
argument0 = REAL - The type of information returned
            0    - Number of 2D Hardware channels
            1    - Number of 3D Hardware channels
            2    - Total number of 2D and 3D channels
===
return = REAL - Depends on the argument, or -1 if failure.
===
//Com:
      You can use this function to determine the number of hardware channels
      available to you.  Note that when collecting the "total" number of
      hardware channels, this isn't the same as adding 3D and 2D.  So check
      the total, rather than adding the first to passes together.
*/
return external_call(sxms.dll_sxfmod_system_getHardwareChannels,argument0);

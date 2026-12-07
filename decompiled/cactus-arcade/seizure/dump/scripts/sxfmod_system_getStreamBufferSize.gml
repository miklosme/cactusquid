/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getStreamBufferSize(returnType);
===
argument0 = REAL - The type of return information
            0    - The file buffer size
            1    - The file buffer size time unit
===
return = REAL - Depends on the argument, or -1 if failure.
===
//Com:
      Use the argument to specify which type of information to return.
      
      Also, when getting a buffer size, make sure to get it's time unit type.
      FMOD_TIMEUNIT_
*/
return external_call(sxms.dll_sxfmod_system_getStreamBufferSize,argument0);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_memory_getStats(returnType);
===
argument0 = REAL - The type of returned information (0-1)
            0    - Amount of allocated memory at time of call
            1    - Maximum allocated memory
===
return = REAL - Depends on arguments, -1 if failure.
===
//Com:
      This can be used to get the current memory reserved for FMOD.
      Passing a 0 gives you the current FMOD memory usage, while a 1
      gives you the maximum.
*/
return external_call(sxms.dll_sxfmod_memory_getStats,argument0);

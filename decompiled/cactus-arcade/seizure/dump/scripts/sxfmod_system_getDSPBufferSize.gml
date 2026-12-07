/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getDSPBufferSize(returnType);
===
argument0 = REAL - The type of return (0-1)
            0    - Buffer length (in SAMPLES)
            1    - The number of buffers
===
return = REAL - Depends on the argument, -1 if failed
===
//Com:
      Returns the current DSP buffer size and the number of buffers.
      Default is 512 SAMPLES with 8 buffers
*/
return external_call(sxms.dll_sxfmod_system_getDSPBufferSize,argument0);

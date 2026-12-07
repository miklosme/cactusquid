/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setDSPBufferSize(length,number);
===
argument0 = REAL - The length for all buffers (in SAMPLES, default is 512)
argument1 = REAL - The number of internal buffers (default 8)
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Lower values will decrease latency, but may cause choppy audio.
      Larger values may decrease choppiness, but increases latency.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setDSPBufferSize,argument0,argument1);

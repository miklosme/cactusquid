/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getNetworkTimeout();
===
No Arguments
===
return = REAL - The length of timeout in milliseconds, or -1 if failed.
===
//Com:
      Returns the length of the timeout when dealing with network streams.
      A -1 is returned if a failure occurred
*/
return external_call(sxms.dll_sxfmod_system_getNetworkTimeout);

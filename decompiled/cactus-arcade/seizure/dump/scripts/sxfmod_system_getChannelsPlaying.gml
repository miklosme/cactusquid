/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getChannelsPlaying();
===
No Arguments
===
return = REAL - The number of currently playing channels, or -1 if failure
===
//Com:
      This can be used to get the number of channels currently playing audio.
*/
return external_call(sxms.dll_sxfmod_system_getChannelsPlaying);

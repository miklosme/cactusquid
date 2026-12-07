/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxeasy_getVolume();
===
No Arguments
===
return = REAL - The current volume setting
*/

if (!sxms.easyPlay) { return 0; };
//sxfmod_channel_getVolume()
return external_call(sxms.dll_sxfmod_channel_getVolume,sxms.easyChannel);

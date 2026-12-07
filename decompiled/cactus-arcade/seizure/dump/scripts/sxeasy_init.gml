/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxeasy_init(channels);
===
argument0 = REAL - The total number of software channels
===
return = REAL - 1 if successful, 0 if failure
*/

//sxfmod_system_create()
if (!external_call(sxms.dll_sxfmod_system_create)) { return 0; };
//sxfmod_system_setOutput()
if (!external_call(sxms.dll_sxfmod_system_setOutput,sxms.FMOD_OUTPUTTYPE_WINMM)) { return 0; };
//sxfmod_system_init()
if (!external_call(sxms.dll_sxfmod_system_init,argument0,sxms.FMOD_INIT_NORMAL,0)) { return 0; };
sxms.easyPlay = 0;
sxms.easyChannel = -1;
return 1;

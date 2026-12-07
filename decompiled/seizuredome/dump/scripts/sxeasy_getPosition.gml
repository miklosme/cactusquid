/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxeasy_getPosition(sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - The type of time unit:  FMOD_TIMEUNIT_
===
return = REAL - The current position
*/

if (!sxms.easyPlay) { return 0; };
//sxfmod_channel_getPosition()
return external_call(sxms.dll_sxfmod_channel_getPosition,sxms.easyChannel,argument0);

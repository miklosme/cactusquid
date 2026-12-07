/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxeasy_setPosition(position,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - Position to set sound
argument1 = REAL - The type of time unit:  FMOD_TIMEUNIT_
===
return = REAL - Successful (1) or failure (0)
*/

if (!sxms.easyPlay) { return 0; };
//sxfmod_channel_setPosition()
return external_call(sxms.dll_sxfmod_channel_setPosition,sxms.easyChannel,argument0,argument1);

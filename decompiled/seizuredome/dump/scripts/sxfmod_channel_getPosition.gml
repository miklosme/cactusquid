/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getPosition(channel,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - A channel handle
argument1 = REAL - The time unit for the position:  FMOD_TIMEUNIT_
===
return = REAL - The current position, or -1 if failure.
===
//Com:
      Returns the current position of the sound in the specified channel.
*/
return external_call(sxms.dll_sxfmod_channel_getPosition,argument0,argument1);

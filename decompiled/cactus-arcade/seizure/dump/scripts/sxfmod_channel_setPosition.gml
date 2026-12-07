/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setPosition(channel,position,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - A channel handle
argument1 = REAL - The position to set
argument2 = REAL - The time unit for the position:  FMOD_TIMEUNIT_
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      Allows you to set what the current position of the channel's sound is.
*/
return external_call(sxms.dll_sxfmod_channel_setPosition,argument0,argument1,argument2);

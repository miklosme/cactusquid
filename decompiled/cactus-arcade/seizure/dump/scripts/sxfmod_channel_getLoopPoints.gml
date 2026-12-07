/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getLoopPoints(channel,returnType,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of information returned.
            0    - The starting loop point
            1    - The ending loop point
argument2 = REAL - The time method for the return:  FMOD_TIMEUNIT_
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      This can be used to obtain the loop points for a channel.  Make sure to
      specify a time unit.
*/
return external_call(sxms.dll_sxfmod_channel_getLoopPoints,argument0,argument1,argument2);

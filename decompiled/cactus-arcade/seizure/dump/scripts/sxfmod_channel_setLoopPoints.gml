/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setLoopPoints(channel,start,sxms.FMOD_TIMEUNIT_,end,sxms.FMOD_TIMEUNIT_);
===
argument0 = REAL - A channel handle
argument1 = REAL - The starting loop point
argument2 = REAL - The timeunit used for argument1:  FMOD_TIMEUNIT_
argument3 = REAL - The ending loop point
argument4 = REAL - The timeunit used for argument3:  FMOD_TIMEUNIT_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This can be used to set internal loop points to the channel.  Note that
      the very begining of audio is 0 while the end is always the length -1.
      
      Example, a 1000ms song's normal loop points are 0 and 999.
*/
return external_call(sxms.dll_sxfmod_channel_setLoopPoints,argument0,argument1,argument2,argument3,argument4);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setLoopCount(channel,loop);
===
argument0 = REAL - A channel handle
argument0 = REAL - The number of times the sound should loop.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      You can set how many times a channel should loop before stopping by
      using this function.  This is the number of times it should loop.  So
      a 1 would make it loop once, while a setting of 0 would make it play
      and stop at end.  If you pass a -1, the sound will loop indefinately.
      (-1 is the default setting).
*/
return external_call(sxms.dll_sxfmod_channel_setLoopCount,argument0,argument1);

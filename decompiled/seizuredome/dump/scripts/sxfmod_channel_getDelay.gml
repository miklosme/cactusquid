/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getDelay(channel,returnType);
===
argument0 = REAL - A channel handle
argument1 = REAL - The type of returned information
            0    - Starting delay amount
            1    - Ending delay amount
===
return = REAL - Depends on argument1, or -1 if failure.
===
//Com:
      This can be used to get a channel's delay lengths.  The returned times
      are in milliseconds.
*/
return external_call(sxms.dll_sxfmod_channel_getDelay,argument0,argument1);

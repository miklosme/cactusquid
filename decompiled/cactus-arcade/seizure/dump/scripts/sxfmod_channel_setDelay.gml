/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setDelay(channel,startDelay,endDelay);
===
argument0 = REAL - A channel handle
argument1 = REAL - The starting delay amount
argument2 = REAL - The ending delay amount
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      The start delay is the amount of time (in milliseconds) before the
      sound starts.  The ending delay is the amount of time after the sound
      has stopped before the channel stops processing.
      
      If you used sxfmod_channel_isPlaying() on a channel with a delay, it
      will return as TRUE while the delay is in progress.
*/
return external_call(sxms.dll_sxfmod_channel_setDelay,argument0,argument1,argument2);

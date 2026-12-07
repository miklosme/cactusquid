/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setFrequency(channel,freq);
===
argument0 = REAL - A channel handle
argument1 = REAL - The frequency for the channel.
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      You can set a channels frequency (in Hz) using this function.  You can
      use negative frequencies to play a sound backwards.
      
      If sound is FMOD_SOFTWARE, then negative frequencies will only work for
      non-streamed sounds.
      
      If using FMOD_HARDWARE with DSOUND, there is a frequency range limit
      which is computer dependant.  If you try to set a setting outside this
      limit, than FMOD will pick the highest or lowest value within the
      allowable limit.  FMOD_SOFTWARE doesn't have this limitiation.
*/
return external_call(sxms.dll_sxfmod_channel_setFrequency,argument0,argument1);

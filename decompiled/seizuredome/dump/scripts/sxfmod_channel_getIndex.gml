/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getIndex(channel);
===
argument0 = REAL - A channel handle
===
return = REAL - The channel index assigned to this channel handle
===
//Com:
      Note, do not get this confused with a channel handle.  This mainly is
      for returning which software channel the audio is being played out
      of.  So example, if you initialized 32 channels and then you played
      a sound, this can be used to figure out which software channel
      the audio is outputing on.
*/
return external_call(sxms.dll_sxfmod_channel_getIndex,argument0);

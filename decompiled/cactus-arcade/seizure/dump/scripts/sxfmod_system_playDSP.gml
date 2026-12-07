/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_playDSP(DSPIndex,channel,pause);
===
argument0 = REAL - Index of a created DSP to play.
argument1 = REAL - The channel to play on (or FMOD_CHANNEL_FREE/REUSE)
argument2 = REAL - Whether to start paused (1) or not (0)
===
return = REAL - The channel 'handle' the sound is being played on,
              - or -1 if failure.
===
//Com:
      This is used to play your created DSP's.  The DSP index must be of an
      existing DSP in FMOD.  This is mainly used for DSP's which generate
      audio rather than take in audio for manipulation.
      
      You can start the audio paused to do any additional audio settings
      to the sound before playing.  Otherwise, just leave 0.
      
      This also allows you to select which channel to play on (from 0 to
      maxchannels - 1) or the flags FMOD_CHANNEL_FREE (which has Fmod do
      channel management for you) or FMOD_CHANNEL_REUSE. 
      
      The return is the channel 'handle' that the DSP is playing on.  You
      can use this channel 'handle' in the sxfmod_channel_ functions.
*/
return external_call(sxms.dll_sxfmod_system_playDSP,argument0,argument1,argument2);

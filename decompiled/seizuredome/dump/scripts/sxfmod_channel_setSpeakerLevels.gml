/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_setSpeakerLevels(channel,sxms.FMOD_SPEAKER_,numberOfInputs,level0,level1,...);
===
argument0 = REAL - A channel handle
argument1 = REAL - The speaker to effect:  FMOD_SPEAKER_
argument2 = REAL - The number of channel inputs (ex: 1 = Mono, 2 = Stereo)
argument3-argument11 = REAL - The level of each input.
===
return = REAL - Whether successful (1) or failed (0).
===
//Com:
      The number of input channels depends on the sound playing on the
      channel.  A mono sound uses 1, a stereo one uses 2, etc.
      For the following arguments (3-11), you specify the level of
      audio (0.0 to 1.0).  You only need to fill in the number of
      arguments for your inputs.  Example, for a mono sound, you only
      need to use argument3, in stereo, you need to use argument3 and 4.
*/
return external_call(sxms.dll_sxfmod_channel_setSpeakerLevels,argument0,argument1,argument2,argument3,argument4,argument5,argument6,argument7,argument8,argument9,argument10,argument11);

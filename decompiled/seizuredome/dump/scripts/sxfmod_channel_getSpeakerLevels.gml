/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channel_getSpeakerLevels(channel,sxms.FMOD_SPEAKER_,input);
===
argument0 = REAL - A channel handle
argument1 = REAL - The speaker to get:  FMOD_SPEAKER_
argument2 = REAL - The channel input to check.
===
return = REAL - The speaker level for the selected channel input
===
//Com:
      Once you pick which speaker, you also need to select which channel input
      to check.  Example, for a mono sample, you would pass a 0 to check the
      input channel.  For stereo, you would need to check 0 and 1.
*/
return external_call(sxms.dll_sxfmod_channel_getSpeakerLevels,argument0,argument1,argument2);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_setSoftwareFormat(smapleRate,soundFormat,speakerNumber,maxChannel,sxms.FMOD_DSP_RESAMPLER_);
===
argument0 = REAL - The sample rate for the soundcard, default is 48000 (Hz)
argument1 = REAL - The type of sound format to use:  FMOD_SOUND_FORMAT_
argument2 = REAL - The number of channels/speakers to initialize the
                 - soundcard to.  Example: 1 = Mono, 2 = Stereo, etc.
                 - (default is 2)
argument3 = REAL - The maximum channel count in loaded/created sounds.
argument4 = REAL - The DSP resampler type:  FMOD_DSP_RESAMPLER_
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This can be used to set the output format for the soundcard.
      These include the frequency (Hz), the bits per sample, and the number
      of channels/speakers.
      
      If this isn't called, sxfmod_system_init() takes care of it for you.
      This can only be used before sxfmod_system_init() is called.
*/
return external_call(sxms.dll_sxfmod_system_setSoftwareFormat,argument0,argument1,argument2,argument3,argument4);

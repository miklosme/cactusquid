/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSoftwareFormat(returnType);
===
argument0 = REAL - The type of return information (0-3).
            0    - The current samplerate
            1    - A FMOD_SOUND_FORMAT_
            2    - Current number of channels/speakers
            3    - The maximum channel depth on sounds
            4    - The DSP resampler type
            5    - The bits per sample
===
return = REAL - Depends on the argument, -1 if failed.
===
//Com:
      The type of FMOD_SOUND_FORMATS that can be returned are:
          FMOD_SOUND_FORMAT_NONE
          FMOD_SOUND_FORMAT_PCM8
          FMOD_SOUND_FORMAT_PCM16
          FMOD_SOUND_FORMAT_PCM24
          FMOD_SOUND_FORMAT_PCM32
          FMOD_SOUND_FORMAT_PCMFLOAT
          
      The type of FMOD_DSP_RESAMPLERS that can be returned are:
          FMOD_DSP_RESAMPLER_NOINTERP
          FMOD_DSP_RESAMPLER_LINEAR
          FMOD_DSP_RESAMPLER_CUBIC
          FMOD_DSP_RESAMPLER_SPLINE 
*/
return external_call(sxms.dll_sxfmod_system_getSoftwareFormat,argument0);

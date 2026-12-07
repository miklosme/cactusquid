/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_channelGroup_getSpectrum(group,size,channelOffset,sxms.FMOD_DSP_FFT_WINDOW_);
===
argument0 = REAL - A channel group handle
argument1 = REAL - The total number of slot values (size of array)
argument2 = REAL - The channel offset (for example, stereo streams)
argument3 = REAL - The FFT window type  FMOD_DSP_FFT_WINDOW_
===
return = NULL
===
//Com:
      This works just like sxfmod_system_getSpectrum(), except you can get
      spectrum anaylsis via a channel group, rather than the entire output
      audio.
      
      Check sxfmod_system_getSpectrum() for more information.
*/
return external_call(sxms.dll_sxfmod_channelGroup_getSpectrum,argument0,argument1,argument2,argument3);

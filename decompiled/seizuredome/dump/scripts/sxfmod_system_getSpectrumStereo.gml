/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSpectrumStereo(size,sxms.FMOD_DSP_FFT_WINDOW_);
===
argument0 = REAL - The total number of slot values (size of array)
argument1 = REAL - The FFT window type  FMOD_DSP_FFT_WINDOW_
===
return = NULL
===
//Com:
      This can be used to get visual or spectrial analysis from all currently
      playing audio.
      
      This works just like sxfmod_system_getSpectrum except the channel offset
      cannot be specified.  It's designed to pull both left and right
      sound channels and place them together into a single array.
      
      (Basically, this mimics the "old way" SXMS2 did it's spectrum anaylsis)
      
      Note:  This function only pulls the data from the audio and stores it
      into an array in the DLL.  To actually obtain the values, use
      sxfmod_getSpectrum() after this call. 
*/
return external_call(sxms.dll_sxfmod_system_getSpectrumStereo,argument0,argument1);

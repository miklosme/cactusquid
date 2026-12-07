/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSpectrum(size,channelOffset,sxms.FMOD_DSP_FFT_WINDOW_);
===
argument0 = REAL - The total number of slot values (size of array)
argument1 = REAL - The channel offset (for example, stereo streams)
argument2 = REAL - The FFT window type  FMOD_DSP_FFT_WINDOW_
===
return = NULL
===
//Com:
      This can be used to get visual or spectrial analysis from all currently
      playing audio.
      
      argument0 is the total number of slots.  The larger the array, the more
      "detailed" the returned information (since the audio signal is spread
      out over the entire array).  The lowest you can set is 64 and must be
      in powers of 2 (Ex:  64, 128, 256, 512, etc).  The maximum setting is
      8192.
      
      argument1 allows you to select which sound channel in a multi sound
      audio (like stereo).  Use 0 to get the "left", and 1 to get the "right"
      speaker.  In audio that supports more sound channels, you can get
      those independantly as well. 
      
      argument2 is the type of automatic windowing.  Use
      FMOD_DSP_FFT_WINDOW_RECT for no windowing. 
      
      This function is system wide. So use this if you want to get the
      entire system spectrum, rather than individual channels/sounds.
      
      Note:  This function only pulls the data from the audio and stores it
      into an array in the DLL.  To actually obtain the values, use
      sxfmod_getSpectrum() after this call. 
*/
return external_call(sxms.dll_sxfmod_system_getSpectrum,argument0,argument1,argument2);

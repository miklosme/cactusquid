/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_isPlaying();
===
No Arguments
===
return = REAL - Whether currently playing (1) or not (0).
===
//Com:
      Tells whether a song is currently playing or not.
      
      This can be a bit buggy depending on the input plugin.
*/
return external_call(sxms.dll_sxwamp_isPlaying);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_getSpeakerMode();
===
No Arguments
===
return = REAL - The current speaker mode, or -1 if failure.
===
//Com:
      You can use this to get the current speaker mode setup FMOD is using.
      Use the FMOD_SPEAKERMODE_ constants for checking.
*/
return external_call(sxms.dll_sxfmod_system_getSpeakerMode);

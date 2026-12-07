/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_setDefaults(soundIndex,freq,vol,pan,pri);
===
argument0 = REAL - A sound index.
argument1 = REAL - The default frequency
argument2 = REAL - The default volume
argument3 = REAL - The default pan setting
argument4 = REAL - The default priority
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This is used to set some default information about a sound.  Example,
      instead of always setting a sound's volume every time you play it, you
      can make it have a pre-defined volume which it will automatically
      use every time you play that sound.
*/
return external_call(sxms.dll_sxfmod_sound_setDefaults,argument0,argument1,argument2,argument3,argument4);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_getSubSound(parentSoundIndex,subSound,soundIndex);
===
argument0 = REAL - The 'parent' sound index.
argument1 = REAL - The sub sound index to get
argument2 = REAL - A sound index to store the sub sound into
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This allows you to get a sub sound and store it as its own sound.
      You will need to pass the parent sound (or the sound holding sub sounds)
      and you will need to pass which subsound you want to collect.
      
      The last argument is the sound index to store the sub sound in.
*/
return external_call(sxms.dll_sxfmod_sound_getSubSound,argument0,argument1,argument2);

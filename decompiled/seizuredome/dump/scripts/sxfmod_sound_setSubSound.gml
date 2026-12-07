/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_setSubSound(parentSoundIndex,subSound,soundIndex);
===
argument0 = REAL - A sound index.
argument1 = REAL - The index to set as the sub sound
argument2 = REAL - A sound index (the sub sound)
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Allows you to place a sound as part of another sound (or subsound).
      (Think of it as a sound within a sound)
      
      The first argument is the 'parent' sound, or the sound which will
      hold the sub sound.
      
      You then need to set an index which will identify the sub sound.
      
      The last argumnet is the sound index of a 'child' sound, or the sound
      which will be added as a sub sound.
*/
return external_call(sxms.dll_sxfmod_sound_setSubSound,argument0,argument1,argument2);

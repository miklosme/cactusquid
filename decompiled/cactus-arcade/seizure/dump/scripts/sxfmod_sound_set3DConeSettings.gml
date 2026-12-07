/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_sound_set3DConeSettings(soundIndex,insideAngle,outsideAngle,vol);
===
argument0 = REAL - A sound index.
argument1 = REAL - The inside cone angle.
argument2 = REAL - The outside cone angle.
argument3 = REAL - The outside volume
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Allows you to set the inside and outside angles of a sound projection
      cone, as well as the volume of the sound outside the outside angle of
      the sound cone.
      
      arguments1-2 are measured in degrees (0-360)
      
      argument3 is a volume from 0.0 to 1.0 (none to full)
*/
return external_call(sxms.dll_sxfmod_sound_set3DConeSettings,argument0,argument1,argument2,argument3);

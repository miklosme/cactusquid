/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_set3DSettings(dopplerScale,distance,rolloff);
===
argument0 = REAL - Doppler scale amount
argument1 = REAL - Distance factor
argument2 = REAL - Rolloff Scale
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      argument0 is the scaling factor for the doppler shift.  Default value
      is 1.0.  Doppler is the pitch bending effect when a sound comes towards
      the listener or moves away from it, much like the effect you hear when
      a train goes past you with it's horn sounding.  FMOD's effective speed
      of sound at a doppler factor of 1.0 is 340 m/s.
      
      argument1 is the distance factor relative to FMOD's units.  Default
      value is 1.0 (1.0 = 1 meter).  This only effects dopplor.
      
      argument2 is the rolloff or attenuation for 3D sound.  Default is 1.0.
      This effects how fast sound drops off.
*/
return external_call(sxms.dll_sxfmod_system_set3DSettings,argument0,argument1,argument2);

/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_system_createDSPByType(sxms.FMOD_DSP_TYPE_,DSPIndex);
===
argument0 = REAL - The type of DSP to create:  FMOD_DSP_TYPE_
argument1 = REAL - An index number for the created DSP
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      This function is used to create a "pre-built" DSP type.  When selecting
      a type, you should use the FMOD_DSP_TYPE_ constants avaliable.
      
      For argument1, assign this created DSP an index so that it can be
      referenced and cleared. 
*/
return external_call(sxms.dll_sxfmod_system_createDSPByType,argument0,argument1);

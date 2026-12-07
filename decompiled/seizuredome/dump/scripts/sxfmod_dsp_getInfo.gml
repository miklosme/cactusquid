/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getInfo(dps,returnType);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - The type of information to return (0 to 4)
===
return = STRING - Depends on argument1, "" if error.
===
//Com:
      This can be used to get more general information about the DSP Unit.
      
      Various types of information can be return, which are outlined here:
      0 - Name of the DSP
      1 - (REAL) Version of the DSP
      2 - (REAL) The number of channels the DSP can work with
      3 - (REAL) Configuration Dialog's width (pixels)
      4 - (REAL) Configuration Dialog's height (pixels) 
*/
return external_call(sxms.dll_sxfmod_dsp_getInfo,argument0,argument1);

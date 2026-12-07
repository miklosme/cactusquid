/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_getParameterInfo(dsp,parameter,returnType);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - A parameter index number
argument2 = REAL - The type of information to return (0 to 4)
===
return = STRING - Depends on argument2, "" on error
===
//Com:
      This function is used to get various information about a parameter.
      
      argument2 is used to determine what information to return.  The
      following types of data can be returned:
      
      0 - Name of the parameter
      1 - The parameter's Label
      2 - A short discription of the parameter
      3 - (REAL) the mininum value which can be set to the parameter
      4 - (REAL) the maximum value which can be set to the parameter
      
      For 3 and 4, these are numbers in the form of a string.
      
      Remember that the type of parameters avaliable are determined by the
      type of DSP in use (so parameter 0 for one DSP won't be the same as
      another in most cases). 
*/
return external_call(sxms.dll_sxfmod_dsp_getParameterInfo,argument0,argument1,argument2);

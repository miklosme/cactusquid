/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxfmod_dsp_showConfigDialog(dsp,embed);
===
argument0 = REAL - A DSP index handle
argument1 = REAL - Whether to show in the GM window (1) or not (0)
===
return = REAL - Whether successful (1) or failure (0)
===
//Com:
      Some DSP's include a GUI which can be used to edit settings.  Note the
      key word here as "some".  Not all DSP's have a dialog and it should
      not be assumed one is available. 
*/
return external_call(sxms.dll_sxfmod_dsp_showConfigDialog,argument0,argument1);

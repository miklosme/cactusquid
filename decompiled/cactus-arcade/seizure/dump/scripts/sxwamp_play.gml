/*Shaltif's Xtreme Music and Sound
--The Fmod / WinAmp Wrapper for Game Maker
--Brandon Rohrer © 2003-2006
============================================
sxwamp_play(filename);
===
argument0 = STRING - The filepath and name of a file to play
===
return = REAL - Whether successful (1) or failed (0)
===
//Com:
      Plays the specified file.  You may pass "dialog" for the function
      to automatically pull up an "open filename" dialog.
      
      Make sure the output and input plugin have been loaded before playing
      any audio.  Also, make sure the input plugin supports the specified
      file format.
*/
if (argument0 = "dialog") { argument0 = get_open_filename("All Files|*.*",""); };
if (!file_exists(argument0) or argument0 = "") { return 0; };
return external_call(sxms.dll_sxwamp_play,argument0);

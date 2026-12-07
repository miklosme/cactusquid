// object example2 (index 27)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//Create the SXMS engine and have internal error checking enabled
//Make sure you have a "dummy" object called sxms before calling this
sxms_create(working_directory+"\SXMS-3.dll",1);
//Initialize the sxwamp functions
sxwamp_init();
//Select an output plugin to use
var output; output = get_open_filename("WinAmp Output|out_*.dll","");
if (file_exists(output) and output != "") {
   //Select an input plugin
   input = get_open_filename("WinAmp Input|in_*.dll","");
   if (file_exists(input) and input != "") {
      //Set the output plugin (this must always be done before setting input)
      if (sxwamp_output_load(output)) {
         //If output was set successfully, set the input plugin
         //If error on loading input, show message
         if (!sxwamp_input_load(input)) { show_message("Error, unable to load input plugin"); };
      } else { show_message("Error, unable to load output plugin"); };
   } else { show_message("No input plugin specified"); };
} else { show_message("No output plugin specified"); };
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_text(0,0,"Press 'P' to load and play a song.");
draw_text(0,20,"Press 'S' to stop a currently playing song.");
draw_text(0,40,"Press 'I' to change the input plugin.");
draw_text(0,60,"Press 'O' to change the output plugin.");
draw_text(0,80,"Press 'A' to view the about dialog.");
draw_text(0,100,"Press 'C' to view the configure.");
// --- end code ---

// ===== EVENT: keypress S (type=9, subtype=83) =====
// --- code action ---
sxwamp_stop(); //Stop all current WinAmp playback
// --- end code ---

// ===== EVENT: keypress P (type=9, subtype=80) =====
// --- code action ---
sxwamp_stop(); //Stop all current playback
sxwamp_play("dialog"); //Play selected song
//Since I am using "dialog", an open filename dialog will appear.
//You may, of course, just send it a filename directly
//ex:  sxwamp_play("my_song.mp3"); (just make sure to include a filepath)
// --- end code ---

// ===== EVENT: keypress O (type=9, subtype=79) =====
// --- code action ---
var output; output = get_open_filename("WinAmp Output|out_*.dll","");
if (file_exists(output) and output != "") {
   sxwamp_stop(); //Stop all current playback
   sxwamp_output_remove(); //Remove the current output plugin
   sxwamp_input_remove();  //Remove the current input plugin
   sxwamp_output_load(output);  //Add the new output plugin
   sxwamp_input_load(input); //Reload the current input plugin
};

/*Note
When changing the output plugin, you need to remove and reload the current
input plugin.  This is because the input plugin needs to set settings to the
output plugin before it will work properly.
*/
// --- end code ---

// ===== EVENT: keypress I (type=9, subtype=73) =====
// --- code action ---
input = get_open_filename("WinAmp Input|in_*.dll","");
if (file_exists(input) and input != "") {
   sxwamp_stop(); //Stop all current playback
   sxwamp_input_remove(); //Remove the current input plugin
   sxwamp_input_load(input);  //Add the new input plugin
};
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
sxwamp_getConfigure(0); //Display the configuration dialog for input plugin
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
sxwamp_getAbout(0); //Get the about dialog for input plugin
// --- end code ---

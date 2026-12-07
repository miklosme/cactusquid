// object objDSP (index 28)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//Since this "obj" is a bit complex, I made a "simplified" commented
//version at the very bottom of this event.
//You might want to read that first before trying to figure out how
//this object works.

//Create a DSP.  Type is Low Pass with index 0
sxfmod_system_createDSPByType(sxms.FMOD_DSP_TYPE_LOWPASS,0);
//Add the created DSP to the entire system
sxfmod_system_addDSP(0);

//A few types that this example will allow you to check out
//Check out sxms_internal() for more.
type[0] = sxms.FMOD_DSP_TYPE_LOWPASS
type[1] = sxms.FMOD_DSP_TYPE_ITLOWPASS
type[2] = sxms.FMOD_DSP_TYPE_HIGHPASS
type[3] = sxms.FMOD_DSP_TYPE_ECHO
type[4] = sxms.FMOD_DSP_TYPE_FLANGE
type[5] = sxms.FMOD_DSP_TYPE_DISTORTION
type[6] = sxms.FMOD_DSP_TYPE_PARAMEQ
type[7] = sxms.FMOD_DSP_TYPE_PITCHSHIFT
type[8] = sxms.FMOD_DSP_TYPE_CHORUS
type[9] = sxms.FMOD_DSP_TYPE_REVERB
type[10] = sxms.FMOD_DSP_TYPE_ITECHO
//Just text for drawing purposes
text[0] = "LOWPASS";
text[1] = "ITLOWPASS";
text[2] = "HIGHPASS";
text[3] = "ECHO";
text[4] = "FLANGE";
text[5] = "DISTORTION";
text[6] = "PARAMEQ";
text[7] = "PITCHSHIFT";
text[8] = "CHORUS";
text[9] = "REVERB";
text[10] = "ITECHO";
//The number of different parameters for each type of DSP
//Mainly used just for the drawing example
num[0] = 2;
num[1] = 2;
num[2] = 2;
num[3] = 5;
num[4] = 4;
num[5] = 1;
num[6] = 3;
num[7] = 4;
num[8] = 8;
num[9] = 6;
num[10] = 5;

use = 0;

for (i = 0; i < num[use]; i += 1) {
    mini[i] = real(sxfmod_dsp_getParameterInfo(0,i,3));
    maxi[i] = real(sxfmod_dsp_getParameterInfo(0,i,4));
    curr[i] = sxfmod_dsp_getParameter(0,i);
};


//Alright, simple example 101.

//To create a DSP, use the function
//   sxfmod_system_createDSPByType()
//There are many different type of "pre-built" DSP's to work with, check
//sxms_internal() for the flags.

//Once you've created a DSP, you need to attach it to either a channel
//or the entire system for it to take effect.
//To do so, you use either sxfmod_system_addDSP() or sxfmod_channel_addDSP().

//By default, a DSP is set to "active" when you add it.  If you wish, you
//can set the active state using sxfmod_dsp_setActive().

//Each DSP has a set number of parameters you can effect.  The number of
//parameters avaliable depend on the DSP type.  There are a set of
//constants you can use to set a DSP's parameter.
//I've also put additional information on the ranges for each parameter
//in the sxms_internal() script.

//Once you are done with a DSP, you can remove it via the sxfmod_dsp_remove()
//script.  Note that this only removes it, it's not actually deleted.
//This is so you could attach it to say, a different channel.
//To actually DELETE the DSP, you need to use sxfmod_dsp_release()
//DO NOT GET THESE CONFUSED!!
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
//Remove a DSP from it's attached (or added) source
//In this case, remove the DSP we had attached to the system chain
sxfmod_dsp_remove(0);
//Release or free the DSP, this completely clears/deletes it
sxfmod_dsp_release(0);
// --- end code ---

// ===== EVENT: end_step (type=3, subtype=2) =====
// --- code action ---
//This mainly allows us to interact with the nice GUI for the example
if (mouse_check_button_pressed(mb_left)) {
   if (mouse_y > 100 and mouse_x < 100) {
      //If we selected a DSP
      use = floor((mouse_y-100)/18);
      if (use > 10) { use = 10; };
      sxfmod_dsp_remove(0); //Remove previous
      sxfmod_dsp_release(0); //Delete the previous
      sxfmod_system_createDSPByType(type[use],0); //Make a new DSP, type depending on mouse location
      sxfmod_system_addDSP(0); //Add DSP to the system chain
      for (i = 0; i < num[use]; i += 1) { //Pull parameter info
          mini[i] = real(sxfmod_dsp_getParameterInfo(0,i,3));
          maxi[i] = real(sxfmod_dsp_getParameterInfo(0,i,4));
          curr[i] = sxfmod_dsp_getParameter(0,i);
      };
   } else if (mouse_y > 100 and mouse_y < 281) {
     //If we selected a parameter bar, this is used to set the parameter
     pam = floor((mouse_x - 100)/30);
     if (pam < num[use]) {
        val = ((180 - (mouse_y - 100))/180)*(maxi[pam]-mini[pam]);
        sxfmod_dsp_setParameter(0,pam,maxi[pam]-val);
        curr[pam] = sxfmod_dsp_getParameter(0,pam);
     };
   };
};
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//Basically, draws our nice GUI
for (i = 0; i < 11; i += 1) {
    draw_text(4,100+i*18,text[i]);
};
draw_rectangle(0,100+use*18,100,100+use*18+18,1);

for (i = 0; i < num[use]; i += 1) {
    draw_line(120+i*30,100,120+i*30,280);
    draw_line(115+i*30,100+(((curr[i]-mini[i])/(maxi[i]-mini[i])*180)),125+i*30,100+(((curr[i]-mini[i])/(maxi[i]-mini[i]))*180));
};
// --- end code ---

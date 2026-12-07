// object visual1 (index 23)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
r1 = make_color_hsv(0,128,255);
r2 = make_color_hsv(0,255,128);
r3 = make_color_hsv(0,128,64);
r4 = make_color_hsv(0,255,32);
l1 = make_color_hsv(150,128,255);
l2 = make_color_hsv(150,255,128);
l3 = make_color_hsv(150,128,64);
l4 = make_color_hsv(150,255,32);
lt = 0; rt = 0;
al = 1; alarm[2] = 1;
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
al -= 0.01;
if (al > 0) { alarm[2] = 1; } else { al = 0; };
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if (constant.visualreset) { var count; count = 0; while (count < 128) { l[count] = 0; r[count] = 0; count += 1; }; constant.visualreset = 0; };
if (sxms.easyChannel != -1) {
   sxfmod_channel_getSpectrum(sxms.easyChannel,512,0,sxms.FMOD_DSP_FFT_WINDOW_RECT);
   draw_rectangle_color(0,100,400,300,c_black,c_black,c_black,c_black,0);
   var count, a, top; count = 0; top = 0;
   lt -= 1; rt -= 1; if (lt < 0) { lt = 0; }; if (rt < 0) { rt = 0; };
   while (count < 128) {
         a = (sxfmod_getSpectrum(count)*100);
         if (top < a) { top = a; };
         if (l[count] < a) { l[count] = a; };
         draw_line_color(198-count,200-l[count],198-count,200+l[count],l3,l4);
         draw_line_color(198-count,200-a,198-count,200+a,l1,l2);
         count += 1;
   };
   if (lt < top) { lt = top; };
   draw_line_color(0,200-lt,198,200-lt,l1,l1);
   draw_line_color(0,200+lt,198,200+lt,l2,l2);
   sxfmod_channel_getSpectrum(sxms.easyChannel,512,1,sxms.FMOD_DSP_FFT_WINDOW_RECT);
   count = 0; top = 0;
   while (count < 128) {
         a = (sxfmod_getSpectrum(count)*100);
         if (top < a) { top = a; };
         if (r[count] < a) { r[count] = a; };
         draw_line_color(count+202,200-r[count],count+202,200+r[count],r3,r4);
         draw_line_color(count+202,200-a,count+202,200+a,r1,r2);
         count += 1;
   };
   if (rt < top) { rt = top; };
   draw_line_color(202,200-rt,400,200-rt,r1,r1);
   draw_line_color(202,200+rt,400,200+rt,r2,r2);
};
draw_set_alpha(al*0.5);
draw_rectangle_color(0,280,400,300,c_black,c_black,c_black,c_black,0);
draw_set_alpha(1);
draw_text_color(10,280,"Spectro Graph (Stereo)",c_white,c_white,c_white,c_white,al);
// --- end code ---

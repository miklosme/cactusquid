// object visual3 (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
face = surface_create(400,200);
buffer = surface_create(400,200);
surface_set_target(buffer);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
surface_reset_target();
surface_set_target(face);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
surface_reset_target();
alarm[0] = 1; alarm[1] = 1; alarm[2] = 1;
hue = 0; rot = 0; vrot = 0; xscale = 1.1; yscale = 1.1; cvis = 1; vis = 1;
col = make_color_hsv(hue,255,255); al = 1;
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
surface_free(face);
surface_free(buffer);
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
al -= 0.01;
if (al > 0) { alarm[2] = 1; } else { al = 0; };
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
vrot = floor(random(360));
xscale = random(1)+0.5;
yscale = random(1)+0.5;
vis = floor(random(2));
alarm[1] = abs(vrot-rot)+30;
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
surface_set_target(face);
draw_rectangle_color(0,0,400,200,c_black,c_black,c_black,c_black,0);
if (rot < vrot) { rot += 1; } else if (rot > vrot) { rot -= 1; };
if (abs(rot-vrot) < 2) { rot = vrot; };
odir = point_direction(200*xscale,100*yscale,0,0);
odis = point_distance(200*xscale,100*yscale,0,0);
draw_surface_ext(buffer,200+lengthdir_x(odis,odir+rot),100+lengthdir_y(odis,odir+rot),xscale,yscale,rot,c_white,0.98);
sxfmod_channel_getSpectrum(sxms.easyChannel,512,0,sxms.FMOD_DSP_FFT_WINDOW_RECT);
var count, l, r, lt, rt, lf, rf; count = 0; lt = 0; rt = 0; lf = 0; rf = 0;
while (count < 40) {
      l[count] = sxfmod_getSpectrum(count);
      lt += l[count];
      if (l[count] > lf) { lf = l[count]; };
      count += 1;
}; count = 0; lt = (lt/40);
sxfmod_channel_getSpectrum(sxms.easyChannel,512,1,sxms.FMOD_DSP_FFT_WINDOW_RECT);
while (count < 40) {
      r[count] = sxfmod_getSpectrum(count);
      rt += r[count];
      if (r[count] > rf) { rf = r[count]; };
      count += 1;
}; count = 0; rt = (rt/40);
while (count < 40) {
      draw_ellipse_color(200-l[count]*200,100-l[count]*100,200+r[count]*200,100+r[count]*100,c_white,c_white,1);
      count += 1;
}; count = 0;
while (count < 40) {
      dir = floor(random(360));
      xen = 200+lengthdir_x(l[count]*100,dir);
      yen = 100+lengthdir_y(l[count]*100,dir);
      draw_line_color(200,100,xen,yen,c_white,col);
      draw_circle_color(xen,yen,r[count]*20,col,col,0);
      count += 1;
};
if (cvis > vis) { cvis -= 0.05; } else if (cvis < vis) { cvis += 0.05; };
if (abs(cvis-vis) < 0.1) { cvis = vis; };
draw_set_alpha(cvis);
draw_rectangle_color(0,100-(lt*100),100+100*lf,100+(lt*100),col,col,col,col,0);
draw_rectangle_color(400,100-(rt*100),300-100*rf,100+(rt*100),col,col,col,col,0);
draw_set_alpha(1);
surface_reset_target();
surface_copy(buffer,0,0,face);
alarm[0] = 1;
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_rectangle_color(0,100,400,300,c_black,c_black,c_black,c_black,0);
draw_surface_ext(buffer,0,100,1,1,0,c_white,1);
col = make_color_hsv(hue,255,255);
hue += 1; if (hue > 255) { hue = 0; };
draw_set_alpha(al*0.5);
draw_rectangle_color(0,280,400,300,c_black,c_black,c_black,c_black,0);
draw_set_alpha(1);
draw_text_color(10,280,"Atomic Scribble",c_white,c_white,c_white,c_white,al);
// --- end code ---

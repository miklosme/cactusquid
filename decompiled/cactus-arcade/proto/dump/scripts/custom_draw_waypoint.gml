draw_set_blend_mode(bm_normal)
draw_sprite_ext(sprite0,0,get_x[i],get_y[i],0.5,0.5,0,c_white,1)
draw_set_blend_mode(bm_add)
draw_circle_color(get_x[i]-0.5,get_y[i]-0.5,16-random(1),c_red,c_black,0)


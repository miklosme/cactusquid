// object editor_small (index 27)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
instance_create(12+floor(mouse_x/24)*24,12+floor(mouse_y/24)*24,edit_square_small)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if mouse_check_button(mb_left)
{
draw_sprite(sprite16,0,12+floor(mouse_x/24)*24,12+floor(mouse_y/24)*24)
}
draw_set_color(c_red)
draw_point(mouse_x,mouse_y)
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
room=editor_big
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
my_file=get_save_filename("*.*|Any files","new_enemy.txt")
global.my_file=file_text_open_write(my_file)
global.i=0
with edit_square_small
{
file_text_write_string(global.my_file,"my_i["+string(global.i)+"]=instance_create(x+"+string(x-216)+",y+"+string(y-216)+",sblock)")
global.i+=1
file_text_writeln(global.my_file)
}
file_text_write_string(global.my_file,"pieces="+string(instance_number(edit_square_small)))
file_text_close(global.my_file)
// --- end code ---

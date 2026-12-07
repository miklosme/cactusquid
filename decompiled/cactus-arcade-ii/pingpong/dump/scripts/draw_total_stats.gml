text="TOTAL TIME: "+string(round(global.totaltime*(1/room_speed)))+" SEC#MATCHES: "+string(global.matches)+"#BALLS WON: "+string(global.wonballs)+"#BALLS LOST: "+string(global.lostballs)+"#FOULS: "+string(global.totalfouls)+"#SUPERS: "+string(global.superstotal)+"#PERFECT GAMES: "+string(global.perfectgames)
if global.perfectgames=4 text+="#PERFECT TOURNAMENT!"
draw_set_valign(fa_top)
draw_set_color(make_color_hsv(150,100,100))
draw_rectangle(0,0,room_width,room_height,0)
draw_set_color(make_color_hsv(150,100,150))
draw_set_font(font1)
draw_set_halign(fa_left)
draw_text_transformed(512-string_width(text)*3,room_height/2-string_height(text)*1.5,text,6,3,0)
screen_refresh()
sleep(6000)

//game stats total matches, total time, total fouls, total won, total lost, total supers

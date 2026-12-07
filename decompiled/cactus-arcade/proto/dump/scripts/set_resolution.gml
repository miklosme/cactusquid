changed=0
if display_get_width()=640 and changed=0
{
display_set_size(800,600)
view_wport[0]=800
view_hport[0]=425
changed=1
}
if display_get_width()=800 and changed=0
{
display_set_size(1024,768)
view_wport[0]=1024
view_hport[0]=544
changed=1
}
if display_get_width()=1024 and changed=0
{
display_set_size(640,480)
view_wport[0]=640
view_hport[0]=340
changed=1
}
with all persistent=1
room_restart()
with all persistent=0

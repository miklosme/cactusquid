with president
{
if state<2
{
state+=1
if state=2
{
sound_loop(loadscream1)
sound_loop(loadscream2)
sound_loop(hurtscream)
}
}
else
{
state+=1
sound_play(endspeech)
with door on=1
with bodyguard
{
text[0]=""
text[1]="WHAT HAVE YOU DID!?#YOU KILLED HIM!"
start=0
texts=1
over=0
}
}
}

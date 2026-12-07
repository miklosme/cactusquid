if !gmsql_init()
  {
   show_message('Could not initiate GMSQL.');
   exit;
  }

if !gmsql_connect('freesql.org','cactus','broder','retro2')
  {
   show_message('Failed to connect to database server.');
   exit;
  }
  
if !gmsql_query('insert into retroII (name,score) values ("'+string_upper(playername)+'",'+string(highscore)+')')
  {
   show_message('Failed to insert score in database.');
   exit;
  }
  else 
  {
  highscore=0
  with gameplay
    {
    my_file=file_text_open_write('retro2.bh')
    file_text_write_string(my_file,string(highscore))
    file_text_close(my_file)
    }
    }

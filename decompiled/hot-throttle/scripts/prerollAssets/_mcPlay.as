package prerollAssets
{
   import flash.display.MovieClip;
   
   [Embed(source="/_assets/assets.swf", symbol="symbol38")]
   public dynamic class _mcPlay extends MovieClip
   {
      
      public var mcPlayBtn:MovieClip;
      
      public var over:MovieClip;
      
      public function _mcPlay()
      {
         super();
         addFrameScript(0,this.frame1);
      }
      
      internal function frame1() : *
      {
         stop();
      }
   }
}


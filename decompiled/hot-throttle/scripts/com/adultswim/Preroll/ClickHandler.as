package com.adultswim.Preroll
{
   import flash.display.Sprite;
   import flash.events.*;
   import flash.net.*;
   
   public class ClickHandler extends Sprite
   {
      
      private var stream:Object;
      
      private var blackBg:Object;
      
      private var stageHeight:Number;
      
      private var stageWidth:Number;
      
      private var oStage:Object = GlobalVarContainer.vars.stage;
      
      private var oRoot:Object = GlobalVarContainer.vars.root;
      
      private var gameMethod:Function;
      
      private var strDomain:String;
      
      private var mcPlay:Object;
      
      private var video:Object;
      
      private var gameName:String;
      
      public function ClickHandler()
      {
         this.mcPlay = GlobalVarContainer.vars.mcPlay;
         this.stageWidth = GlobalVarContainer.vars.stageWidth;
         this.stageHeight = GlobalVarContainer.vars.stageHeight;
         this.stream = GlobalVarContainer.vars.stream;
         this.video = GlobalVarContainer.vars.video;
         this.blackBg = GlobalVarContainer.vars.blackBg;
         this.gameName = GlobalVarContainer.vars.gameName;
         this.strDomain = GlobalVarContainer.vars.strDomain;
         this.gameMethod = GlobalVarContainer.vars.gameMethod;
         super();
         trace("ClickHandler initiated");
         this.oStage.addEventListener(MouseEvent.CLICK,this.clickHandler);
      }
      
      private function clickHandler(param1:MouseEvent) : void
      {
         trace("mcPlay",this,this["parent"]);
         this.oStage.removeEventListener(MouseEvent.CLICK,this.clickHandler);
         trace("clickHandler activated - play");
         GlobalVarContainer.vars.prerollDone = true;
         GlobalVarContainer.vars.gameMethod;
         GlobalVarContainer.vars.stream.resume();
      }
      
      private function goToURL(param1:Boolean = false) : void
      {
         var _loc2_:String = "http://games.adultswim.com";
         var _loc3_:String = "";
         switch(param1)
         {
            case true:
               _loc3_ = "_end";
         }
         var _loc4_:URLVariables = new URLVariables();
         _loc4_.cid = "GAME_Ext_" + this.gameName + "_" + this.strDomain + "_preroll" + _loc3_;
         trace("variables.cid",_loc4_.cid);
         var _loc5_:URLRequest = new URLRequest(_loc2_);
         _loc5_.data = _loc4_;
         navigateToURL(_loc5_,"_blank");
      }
   }
}


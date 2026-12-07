package com.adultswim.Preroll
{
   import flash.display.*;
   import flash.events.*;
   import flash.media.*;
   import flash.net.*;
   
   public class NetStreamer extends Sprite
   {
      
      public var nav:Navigation;
      
      private var stageHeight:Number;
      
      private var stream:NetStream;
      
      private var stageWidth:Number;
      
      private var connection:NetConnection;
      
      private var oStage:Object = GlobalVarContainer.vars.stage;
      
      private var oVideo:Object;
      
      private var videoURL:String = GlobalVarContainer.vars.flvPath;
      
      private var flvWidth:Number;
      
      private var flvHeight:Number;
      
      public function NetStreamer()
      {
         this.flvHeight = GlobalVarContainer.vars.flvHeight;
         this.flvWidth = GlobalVarContainer.vars.flvWidth;
         this.stageHeight = GlobalVarContainer.vars.stageHeight;
         this.stageWidth = GlobalVarContainer.vars.stageWidth;
         super();
         this.connection = new NetConnection();
         this.connection.addEventListener(NetStatusEvent.NET_STATUS,this.netStatusHandler);
         this.connection.addEventListener(SecurityErrorEvent.SECURITY_ERROR,this.securityErrorHandler);
         this.connection.connect(null);
      }
      
      private function securityErrorHandler(param1:SecurityErrorEvent) : void
      {
         trace("securityErrorHandler: " + param1);
      }
      
      private function connectStream() : void
      {
         trace("|-o-| connectStream");
         trace("|-o-| rect " + this.oStage + " :: " + this.stageWidth + " : " + this.stageHeight);
         this.stream = new NetStream(this.connection);
         this.stream.addEventListener(NetStatusEvent.NET_STATUS,this.netStatusHandler);
         this.stream.client = new CustomClient();
         var _loc1_:Sprite = new Sprite();
         _loc1_.graphics.beginFill(0);
         _loc1_.graphics.drawRect(0,0,this.stageWidth,this.stageHeight);
         this.oStage.addChild(_loc1_);
         GlobalVarContainer.vars.blackBg = _loc1_;
         var _loc2_:Video = new Video();
         GlobalVarContainer.vars.video = _loc2_;
         trace("!!!!!!!! width: " + this.flvWidth + " : " + this.flvHeight);
         _loc2_.x = (this.stageWidth - this.flvWidth) / 2;
         _loc2_.y = (this.stageHeight - this.flvHeight) / 2;
         _loc2_.width = this.flvWidth;
         _loc2_.height = this.flvHeight;
         _loc2_.attachNetStream(this.stream);
         this.stream.play(this.videoURL);
         GlobalVarContainer.vars.stream = this.stream;
         this.oStage.addChild(_loc2_);
         var _loc3_:MovieClip = new MovieClip();
      }
      
      private function netStatusHandler(param1:NetStatusEvent) : void
      {
         switch(param1.info.code)
         {
            case "NetConnection.Connect.Success":
               this.connectStream();
               break;
            case "NetStream.Play.StreamNotFound":
               trace("Stream not found: " + this.videoURL);
               break;
            case "NetStream.Play.Stop":
               trace("All Stop, Aye");
         }
      }
   }
}

import com.adultswim.Preroll.Navigation;

class CustomClient
{
   
   public var nav:Navigation;
   
   public function CustomClient()
   {
      super();
   }
   
   public function onXMPData(param1:Object) : void
   {
   }
   
   public function onCuePoint(param1:Object) : void
   {
      trace("|-o-| |-o-| cuepoint: time=" + param1.time + " name=" + param1.name + " type=" + param1.type);
      switch(param1.name)
      {
         case "enterPlay":
            GlobalVarContainer.vars.bReady = true;
            this.nav = new Navigation();
      }
   }
   
   public function onMetaData(param1:Object) : void
   {
      trace("metadata: duration=" + param1.duration + " width=" + param1.width + " height=" + param1.height + " framerate=" + param1.framerate);
   }
}

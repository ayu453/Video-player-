package com.nova.player

import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView

class MainActivity:ComponentActivity(){private var player:ExoPlayer?=null;override fun onCreate(savedInstanceState:Bundle?){super.onCreate(savedInstanceState);player=ExoPlayer.Builder(this).build();setContent{NovaScreen(player!!)}}override fun onStop(){super.onStop();player?.pause()}override fun onDestroy(){player?.release();player=null;super.onDestroy()}
@Composable private fun NovaScreen(exo:ExoPlayer){var title by remember{mutableStateOf("Choose a local media file")};val picker=rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()){uri:Uri?->uri?.let{contentResolver.takePersistableUriPermission(it,android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);title=it.lastPathSegment?:"Local media";exo.setMediaItem(MediaItem.fromUri(it));exo.prepare();exo.play()}};MaterialTheme(colorScheme=darkColorScheme(primary=Color(0xFF75E5FF),background=Color(0xFF080B13),surface=Color(0xFF141A2A))){Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF172447),Color(0xFF080B13)))).padding(18.dp),verticalArrangement=Arrangement.spacedBy(16.dp)){Text("✦  N O V A",style=MaterialTheme.typography.headlineSmall,color=Color(0xFF9DEBFF));Text("Your media. Another dimension.",style=MaterialTheme.typography.headlineMedium,color=Color.White);Box(Modifier.weight(1f).fillMaxWidth().background(Color.Black,RoundedCornerShape(16.dp)),contentAlignment=Alignment.Center){AndroidView(factory={ctx->PlayerView(ctx).apply{player=exo;useController=true}},modifier=Modifier.fillMaxSize())};Text(title,color=Color.White,maxLines=1);Button(onClick={picker.launch(arrayOf("video/*","audio/*"))},modifier=Modifier.fillMaxWidth()){Text("＋ Open local media")};Text("AndroidX Media3 · Local playback · Device-supported codecs",color=Color.LightGray,style=MaterialTheme.typography.bodySmall)}}}}
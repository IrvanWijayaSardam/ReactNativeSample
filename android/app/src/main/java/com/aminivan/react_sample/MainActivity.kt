package com.aminivan.react_sample

import com.facebook.react.ReactActivity
import android.content.Intent

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "ReactSample"

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
  }
}

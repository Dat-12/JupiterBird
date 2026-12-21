package com.dtd.jupiterbird;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

    private WebView web;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;

    // Safe-area insets (logical px) handed to the game via the Android bridge.
    private int insetTopPx = 0;
    private int insetBotPx = 0;

    @JavascriptInterface
    public void exitGame() {
        runOnUiThread(new ExitAction(this));
    }

    @JavascriptInterface
    public void openUrl(String url) {
        if (url == null || url.isEmpty()) return;
        Uri parsed;
        try {
            parsed = Uri.parse(url);
        } catch (Exception e) {
            return;
        }
        String scheme = parsed.getScheme();
        if (scheme == null || (!scheme.equalsIgnoreCase("https") && !scheme.equalsIgnoreCase("http"))) return;
        final Uri safeUri = parsed;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, safeUri);
                    intent.addCategory(Intent.CATEGORY_BROWSABLE);
                    startActivity(intent);
                } catch (Exception ignored) {
                    // No browser available -> never crash the game.
                }
            }
        });
    }

    @JavascriptInterface
    public int getInsetTop() {
        float density = getResources().getDisplayMetrics().density;
        return density > 0 ? Math.round(insetTopPx / density) : 0;
    }

    @JavascriptInterface
    public int getInsetBottom() {
        float density = getResources().getDisplayMetrics().density;
        return density > 0 ? Math.round(insetBotPx / density) : 0;
    }

    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.jbHandleBack ? window.jbHandleBack() : false", value -> {
            if (!"true".equals(value)) {
                MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(14, 7, 32));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url != null && url.startsWith("file:///android_asset/")) return false;
                if (url != null && (url.startsWith("https://") || url.startsWith("http://"))) {
                    openUrl(url);
                }
                return true;
            }
        });
        web.addJavascriptInterface(this, "Android");
        setContentView(web);

        web.setOnApplyWindowInsetsListener((v, insets) -> {
            int top = 0;
            int bot = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                try {
                    android.graphics.Insets bars = insets.getInsets(
                            WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    top = bars.top;
                    bot = bars.bottom;
                } catch (Exception ignored) {
                }
            } else if (Build.VERSION.SDK_INT >= 28) {
                try {
                    top = insets.getDisplayCutout() != null ? insets.getDisplayCutout().getSafeInsetTop() : 0;
                    bot = insets.getDisplayCutout() != null ? insets.getDisplayCutout().getSafeInsetBottom() : 0;
                } catch (Exception ignored) {
                }
            }
            insetTopPx = top;
            insetBotPx = bot;
            return insets;
        });

        hideSystemUi();
        web.loadUrl("file:///android_asset/index.html");
    }

    private void hideSystemUi() {
        Window window = getWindow();

        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.systemBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            window.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }

        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = window.getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(lp);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    @Override
    protected void onPause() {
        super.onPause();
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (audioManager != null) {
            try {
                if (focusRequest != null) audioManager.abandonAudioFocusRequest(focusRequest);
                else audioManager.abandonAudioFocus(null);
            } catch (Exception ignored) {
            }
        }
        if (web != null) {
            web.evaluateJavascript("if(window.jbOnNativePause)window.jbOnNativePause();", null);
            web.onPause();
            web.pauseTimers();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (audioManager != null) {
            try {
                if (Build.VERSION.SDK_INT >= 26) {
                    if (focusRequest == null) {
                        focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                                .setAudioAttributes(new AudioAttributes.Builder()
                                        .setUsage(AudioAttributes.USAGE_GAME)
                                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                                        .build())
                                .build();
                    }
                    audioManager.requestAudioFocus(focusRequest);
                } else {
                    audioManager.requestAudioFocus(null, AudioManager.STREAM_MUSIC,
                            AudioManager.AUDIOFOCUS_GAIN);
                }
            } catch (Exception ignored) {
            }
        }
        if (web != null) {
            web.resumeTimers();
            web.onResume();
        }
        hideSystemUi();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}

class ExitAction implements Runnable {
    private final MainActivity activity;

    ExitAction(MainActivity activity) {
        this.activity = activity;
    }

    @Override
    public void run() {
        activity.finish();
    }
}

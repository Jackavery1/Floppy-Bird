package io.github.jackavery1.maestrolegacy;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;
import java.util.Map;

/** Une page plein écran qui lit le jeu, rangé dans l'application. */
public final class JeuActivity extends Activity {
    /** Nom réservé par Google aux pages embarquées. Le changer effacerait les progressions. */
    private static final String HOTE = "appassets.androidplatform.net";
    private static final String ACCUEIL = "https://" + HOTE + "/";

    private static final Map<String, String> TYPES = Map.ofEntries(
            Map.entry("html", "text/html"),
            Map.entry("js", "text/javascript"),
            Map.entry("css", "text/css"),
            Map.entry("json", "application/json"),
            Map.entry("txt", "text/plain"),
            Map.entry("svg", "image/svg+xml"),
            Map.entry("png", "image/png"),
            Map.entry("woff2", "font/woff2"),
            Map.entry("mp3", "audio/mpeg"));

    private WebView page;

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        // Un téléphone couché est trop bas pour le jeu ; une tablette, non.
        if (getResources().getConfiguration().smallestScreenWidthDp < 600)
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams reglages = getWindow().getAttributes();
            reglages.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(reglages);
        }
        ouvrirLeJeu();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::reculer);
        }
    }

    private void ouvrirLeJeu() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        page = new WebView(this);
        page.setBackgroundColor(getColor(R.color.nuit));
        page.setOverScrollMode(View.OVER_SCROLL_NEVER);
        page.setVerticalScrollBarEnabled(false);
        WebSettings reglages = page.getSettings();
        reglages.setJavaScriptEnabled(true);
        reglages.setDomStorageEnabled(true);
        reglages.setMediaPlaybackRequiresUserGesture(false);
        reglages.setAllowFileAccess(false);
        reglages.setAllowContentAccess(false);
        // Le jeu est dessiné : une grande police système casserait ses fenêtres.
        reglages.setTextZoom(100);
        page.setWebViewClient(new Lecteur());
        page.addJavascriptInterface(new Pont(), "MaestroAndroid");
        setContentView(page);
        page.loadUrl(ACCUEIL);
        page.requestFocus();
    }

    /** « Retour » recule d'une étape dans le jeu ; à l'accueil, il quitte l'application. */
    private void reculer() {
        page.evaluateJavascript(
                "window.maestroRetour ? window.maestroRetour() : null",
                recule -> {
                    if ("true".equals(recule)) return;
                    // Pas de réponse : les crédits, la confidentialité, ou le jeu qui charge.
                    boolean ailleurs = "null".equals(recule) && !ACCUEIL.equals(page.getUrl());
                    if (ailleurs) page.loadUrl(ACCUEIL);
                    else moveTaskToBack(true);
                });
    }

    @Override
    public boolean onKeyDown(int touche, KeyEvent evenement) {
        if (touche == KeyEvent.KEYCODE_BACK
                && Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            reculer();
            return true;
        }
        return super.onKeyDown(touche, evenement);
    }

    @Override
    protected void onResume() {
        super.onResume();
        page.onResume();
    }

    @Override
    protected void onPause() {
        page.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        page.destroy();
        super.onDestroy();
    }

    @Override
    public void onWindowFocusChanged(boolean actif) {
        super.onWindowFocusChanged(actif);
        if (actif) cacherLesBarres();
    }

    @SuppressWarnings("deprecation")
    private void cacherLesBarres() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController barres = getWindow().getInsetsController();
            if (barres == null) return;
            barres.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            barres.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    private void ouvrir(Intent intention) {
        try {
            startActivity(intention);
        } catch (ActivityNotFoundException absente) {
            // Aucune application pour ça : le jeu continue.
        }
    }

    /** Ce que la page du jeu peut demander au téléphone. */
    private final class Pont {
        @JavascriptInterface
        public void partager(String texte) {
            Intent envoi = new Intent(Intent.ACTION_SEND)
                    .setType("text/plain")
                    .putExtra(Intent.EXTRA_TEXT, texte);
            runOnUiThread(() -> ouvrir(Intent.createChooser(envoi, null)));
        }
    }

    private final class Lecteur extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(
                WebView vue, WebResourceRequest demande) {
            Uri adresse = demande.getUrl();
            String chemin = adresse.getPath();
            if (!HOTE.equals(adresse.getHost()) || chemin == null) return absente();
            if (chemin.endsWith("/")) chemin += "index.html";
            try {
                return new WebResourceResponse(
                        type(chemin), "utf-8", getAssets().open("www" + chemin));
            } catch (IOException erreur) {
                return absente();
            }
        }

        private String type(String chemin) {
            String fin = chemin.substring(chemin.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
            String type = TYPES.get(fin);
            return type == null ? "application/octet-stream" : type;
        }

        private WebResourceResponse absente() {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Absent",
                    Map.of(), new ByteArrayInputStream(new byte[0]));
        }

        /** Les liens vers l'extérieur s'ouvrent dans le navigateur. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView vue, WebResourceRequest demande) {
            Uri adresse = demande.getUrl();
            if (HOTE.equals(adresse.getHost())) return false;
            ouvrir(new Intent(Intent.ACTION_VIEW, adresse));
            return true;
        }

        /** Android a repris la mémoire du jeu : il repart du menu au lieu de planter. */
        @Override
        public boolean onRenderProcessGone(WebView vue, RenderProcessGoneDetail detail) {
            vue.destroy();
            ouvrirLeJeu();
            return true;
        }
    }
}

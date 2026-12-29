package id.ppidk.psdm;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Membuka website PSDM di dalam aplikasi. Isinya selalu sama dengan website, jadi aplikasinya tidak perlu dipasang
 * ulang setiap websitenya diperbarui.
 */
public class Utama extends Activity {
    private static final String TUAN = "psdm-ppidk.vercel.app";
    private static final String BERANDA = "https://" + TUAN + "/";
    private static final int PILIH = 1;
    private static final int SIMPAN = 2;

    private WebView web;
    private ProgressBar maju;
    private View putus;
    private boolean gagal;
    /** Menunggu berkas yang dipilih untuk diunggah. */
    private ValueCallback<Uri[]> tunggu;
    /** Berkas dari website yang menunggu dipilihkan tempat menyimpannya. */
    private File sementara;

    @Override
    protected void onCreate(Bundle lalu) {
        super.onCreate(lalu);
        FrameLayout akar = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        akar.addView(web, penuh());

        maju = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        akar.addView(maju, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(4), Gravity.TOP));

        putus = buatPutus();
        putus.setVisibility(View.GONE);
        akar.addView(putus, penuh());
        setContentView(akar);

        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        a.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // Ukuran hurufnya mengikuti website, yang sudah disusun untuk layar HP.
        a.setTextZoom(100);

        web.setWebViewClient(new Pengunjung());
        web.setWebChromeClient(new Bingkai());
        // Hanya website PSDM yang pernah dibuka di sini, jadi hanya website itu yang bisa memakai jembatannya.
        web.addJavascriptInterface(new Jembatan(), "PsdmAplikasi");
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String alamat, String agen, String sifat, String jenis, long panjang) {
                if (alamat.startsWith("https://")) keLuar(Uri.parse(alamat));
            }
        });

        if (lalu == null || web.restoreState(lalu) == null) web.loadUrl(BERANDA);
    }

    private static FrameLayout.LayoutParams penuh() {
        return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }

    private int dp(int n) {
        return Math.round(n * getResources().getDisplayMetrics().density);
    }

    /** Halaman saat internetnya terputus. */
    private View buatPutus() {
        LinearLayout k = new LinearLayout(this);
        k.setOrientation(LinearLayout.VERTICAL);
        k.setGravity(Gravity.CENTER);
        k.setPadding(dp(32), dp(32), dp(32), dp(32));
        k.setBackgroundColor(Color.rgb(221, 214, 197));
        k.setClickable(true);
        TextView t = new TextView(this);
        t.setText("Websitenya belum bisa dibuka.\nPeriksa koneksi internetmu, lalu coba lagi.");
        t.setTextSize(17);
        t.setTextColor(Color.rgb(46, 35, 25));
        t.setGravity(Gravity.CENTER);
        k.addView(t);
        Button b = new Button(this);
        b.setText("Coba lagi");
        b.setAllCaps(false);
        b.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (web.getUrl() == null) web.loadUrl(BERANDA);
                else web.reload();
            }
        });
        LinearLayout.LayoutParams letak = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        letak.topMargin = dp(20);
        k.addView(b, letak);
        return k;
    }

    private void pesan(String isi) {
        Toast.makeText(this, isi, Toast.LENGTH_LONG).show();
    }

    /** WhatsApp, email, Google Drive, dan website lain dibuka di aplikasinya masing-masing. */
    private void keLuar(Uri alamat) {
        String s = alamat.getScheme();
        if (!"https".equals(s) && !"http".equals(s) && !"mailto".equals(s) && !"tel".equals(s) && !"whatsapp".equals(s)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, alamat).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException e) {
            pesan("Tidak ada aplikasi yang bisa membuka tautan ini.");
        }
    }

    private class Pengunjung extends WebViewClient {
        // Android 7 ke atas memanggil bentuk ini lewat bentuknya yang baru.
        @Override
        @SuppressWarnings("deprecation")
        public boolean shouldOverrideUrlLoading(WebView v, String alamat) {
            Uri u = Uri.parse(alamat);
            if ("https".equals(u.getScheme()) && TUAN.equals(u.getHost())) return false;
            keLuar(u);
            return true;
        }

        @Override
        public void onPageStarted(WebView v, String alamat, Bitmap ikon) {
            gagal = false;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            gagal = true;
            putus.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView v, String alamat) {
            if (!gagal) putus.setVisibility(View.GONE);
        }
    }

    private class Bingkai extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView v, int persen) {
            maju.setProgress(persen);
            maju.setVisibility(persen < 100 ? View.VISIBLE : View.GONE);
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> hasil, FileChooserParams p) {
            if (tunggu != null) tunggu.onReceiveValue(null);
            tunggu = hasil;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            String[] jenis = jenis(p.getAcceptTypes());
            i.setType(jenis.length == 1 ? jenis[0] : "*/*");
            if (jenis.length > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, jenis);
            try {
                startActivityForResult(i, PILIH);
            } catch (ActivityNotFoundException e) {
                tunggu = null;
                pesan("Tidak ada aplikasi untuk memilih berkas.");
                return false;
            }
            return true;
        }

        /** Mengubah ".pdf,.docx" menjadi jenis yang dikenal Android. */
        private String[] jenis(String[] minta) {
            Set<String> s = new LinkedHashSet<String>();
            for (String kelompok : minta) {
                for (String m : kelompok.split(",")) {
                    m = m.trim().toLowerCase();
                    if (m.startsWith(".")) m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(m.substring(1));
                    if (m != null && m.indexOf('/') > 0) s.add(m);
                }
            }
            return s.toArray(new String[0]);
        }
    }

    /** Dipanggil website untuk menyimpan PDF, tabel, dan lampiran. Lihat simpanBerkas di src/lib/berkas.ts. */
    private class Jembatan {
        private OutputStream tulis;
        private File isi;

        @JavascriptInterface
        public synchronized void mulai() {
            try {
                if (tulis != null) tulis.close();
                isi = File.createTempFile("unduh", null, getCacheDir());
                tulis = new FileOutputStream(isi);
            } catch (IOException e) {
                tulis = null;
            }
        }

        @JavascriptInterface
        public synchronized void tambah(String base64) {
            if (tulis == null) return;
            try {
                tulis.write(Base64.decode(base64, Base64.DEFAULT));
            } catch (IOException e) {
                tulis = null;
            }
        }

        @JavascriptInterface
        public synchronized void selesai(final String nama, final String jenis) {
            final boolean utuh = tulis != null;
            final File berkas = isi;
            try {
                if (utuh) tulis.close();
            } catch (IOException e) {
                return;
            } finally {
                tulis = null;
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (utuh) pilihTempat(berkas, nama, jenis);
                    else pesan("Berkasnya gagal disiapkan. Pastikan penyimpanan HP masih ada.");
                }
            });
        }
    }

    private void pilihTempat(File berkas, String nama, String jenis) {
        if (sementara != null) sementara.delete();
        sementara = berkas;
        int titik = nama.lastIndexOf('.');
        String dikenal = titik < 0 ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(nama.substring(titik + 1).toLowerCase());
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(dikenal != null ? dikenal : jenis == null || jenis.isEmpty() ? "application/octet-stream" : jenis);
        i.putExtra(Intent.EXTRA_TITLE, nama);
        try {
            startActivityForResult(i, SIMPAN);
        } catch (ActivityNotFoundException e) {
            pesan("Berkasnya tidak bisa disimpan di HP ini. Coba lewat browser.");
        }
    }

    @Override
    protected void onActivityResult(int kode, int hasil, Intent data) {
        if (kode == PILIH && tunggu != null) {
            Uri[] u = null;
            if (hasil == RESULT_OK && data != null) {
                ClipData c = data.getClipData();
                if (c != null) {
                    u = new Uri[c.getItemCount()];
                    for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    u = new Uri[] {data.getData()};
                }
            }
            tunggu.onReceiveValue(u);
            tunggu = null;
        } else if (kode == SIMPAN && sementara != null) {
            final File dari = sementara;
            sementara = null;
            if (hasil == RESULT_OK && data != null && data.getData() != null) salin(dari, data.getData());
            else dari.delete();
        }
    }

    private void salin(final File dari, final Uri ke) {
        new Thread() {
            @Override
            public void run() {
                boolean jadi = false;
                try {
                    InputStream baca = new FileInputStream(dari);
                    try {
                        OutputStream tulis = getContentResolver().openOutputStream(ke);
                        try {
                            byte[] b = new byte[65536];
                            for (int n; (n = baca.read(b)) > 0; ) tulis.write(b, 0, n);
                        } finally {
                            tulis.close();
                        }
                        jadi = true;
                    } finally {
                        baca.close();
                    }
                } catch (Exception e) {
                    jadi = false;
                }
                dari.delete();
                final boolean berhasil = jadi;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        pesan(berhasil ? "Berkas tersimpan." : "Berkasnya gagal disimpan. Coba tempat lain.");
                    }
                });
            }
        }.start();
    }

    /** Tombol kembali menutup jendela yang terbuka dulu, lalu mundur satu halaman, lalu keluar. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript(
                "(function(){var d=[].slice.call(document.querySelectorAll('dialog[open]')).pop();if(!d)return 0;d.close();return 1})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String ada) {
                        if ("1".equals(ada)) return;
                        if (web.canGoBack()) web.goBack();
                        else finish();
                    }
                });
    }

    @Override
    protected void onSaveInstanceState(Bundle keluar) {
        super.onSaveInstanceState(keluar);
        web.saveState(keluar);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tunggu != null) tunggu.onReceiveValue(null);
        ((ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}

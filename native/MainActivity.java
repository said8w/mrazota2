package com.hardcore.mrazota.v2;

import android.os.Bundle;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private long lastBack = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Жест/кнопка «назад»: сначала спрашиваем приложение, есть ли куда вернуться
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript(
                    "typeof appBack==='function'&&appBack()", result -> {
                        if ("true".equals(result)) return;
                        long now = System.currentTimeMillis();
                        if (now - lastBack < 2000) { finish(); return; }
                        lastBack = now;
                        Toast.makeText(MainActivity.this, "Ещё раз «назад» — выход", Toast.LENGTH_SHORT).show();
                    });
            }
        });
    }
}

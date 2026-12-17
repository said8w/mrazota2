package tj.mrazota.hardcore;

import android.os.Bundle;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private long lastBack = 0;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript("!!(window.nativeBack&&window.nativeBack())", closed -> {
                    if ("true".equals(closed)) return;
                    long now = System.currentTimeMillis();
                    if (now - lastBack < 2000) { moveTaskToBack(true); return; }
                    lastBack = now;
                    Toast.makeText(MainActivity.this, "Ещё раз «назад» — выход", Toast.LENGTH_SHORT).show();
                });
            }
        });
    }
}

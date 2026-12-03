package com.github.fid3lles.buddybuddygym;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Tela de ponta a ponta também nos Android anteriores ao 15 (o app trata as áreas seguras no CSS).
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);
    }
}

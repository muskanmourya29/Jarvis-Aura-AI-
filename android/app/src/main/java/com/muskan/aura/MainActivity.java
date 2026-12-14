
package com.muskan.aura;

import android.os.Bundle;
import android.Manifest;
import androidx.activity.EdgeToEdge;
import androidx.core.app.ActivityCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int MICROPHONE_PERMISSION_CODE = 101;

    @Override
    public void onCreate(Bundle savedInstanceState) {

        registerPlugin(ContactsPlugin.class);

        super.onCreate(savedInstanceState);

        EdgeToEdge.enable(this);

        ActivityCompat.requestPermissions(
            this,
            new String[]{Manifest.permission.RECORD_AUDIO},
            MICROPHONE_PERMISSION_CODE
        );
    }
}

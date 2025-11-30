package com.focusos.launcher;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register our custom plugin
        registerPlugin(FocusOSPlugin.class);
        
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onBackPressed() {
        // Prevent back button from exiting launcher
        // User must use home button or navigation
    }
}

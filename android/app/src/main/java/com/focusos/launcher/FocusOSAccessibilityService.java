package com.focusos.launcher;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.accessibility.AccessibilityEvent;

import java.util.HashSet;
import java.util.Set;

public class FocusOSAccessibilityService extends AccessibilityService {

    private SharedPreferences prefs;
    private Set<String> blockedPackages = new HashSet<>();
    private boolean focusModeActive = false;
    private Set<String> focusModeAllowedPackages = new HashSet<>();

    @Override
    public void onCreate() {
        super.onCreate();
        prefs = getSharedPreferences("FocusOS", MODE_PRIVATE);
        loadBlockedApps();
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            return;
        }

        String packageName = event.getPackageName() != null ? event.getPackageName().toString() : "";
        
        // Don't block our own app or system UI
        if (packageName.equals(getPackageName()) || 
            packageName.equals("com.android.systemui") ||
            packageName.equals("com.android.launcher3")) {
            return;
        }

        // Check if app should be blocked
        if (shouldBlockApp(packageName)) {
            // Return to FocusOS
            Intent intent = new Intent(this, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            intent.putExtra("blocked_app", packageName);
            startActivity(intent);
        }
    }

    @Override
    public void onInterrupt() {
        // Handle interrupt
    }

    private boolean shouldBlockApp(String packageName) {
        // Check focus mode
        if (focusModeActive && !focusModeAllowedPackages.contains(packageName)) {
            return true;
        }
        
        // Check blocked apps
        if (blockedPackages.contains(packageName)) {
            long blockEndTime = prefs.getLong("block_end_" + packageName, 0);
            if (System.currentTimeMillis() < blockEndTime) {
                return true;
            }
        }
        
        return false;
    }

    private void loadBlockedApps() {
        blockedPackages = prefs.getStringSet("blocked_packages", new HashSet<>());
        focusModeActive = prefs.getBoolean("focus_mode_active", false);
        focusModeAllowedPackages = prefs.getStringSet("focus_mode_allowed", new HashSet<>());
    }

    public void refreshBlockedApps() {
        loadBlockedApps();
    }
}

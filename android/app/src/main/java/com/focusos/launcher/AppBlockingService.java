package com.focusos.launcher;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

import java.util.HashSet;
import java.util.Set;

/**
 * Background service that monitors app usage and enforces blocking
 */
public class AppBlockingService extends Service {

    private static final String CHANNEL_ID = "FocusOSChannel";
    private static final int NOTIFICATION_ID = 1;
    
    private Handler handler;
    private Runnable usageChecker;
    private SharedPreferences prefs;
    private Set<String> blockedPackages = new HashSet<>();
    private boolean focusModeActive = false;

    @Override
    public void onCreate() {
        super.onCreate();
        prefs = getSharedPreferences("FocusOS", MODE_PRIVATE);
        handler = new Handler(Looper.getMainLooper());
        
        createNotificationChannel();
        startForeground(NOTIFICATION_ID, createNotification());
        
        startUsageMonitoring();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        loadBlockedApps();
        return START_STICKY;
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (handler != null && usageChecker != null) {
            handler.removeCallbacks(usageChecker);
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "FocusOS Protection",
                    NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Keeps FocusOS running to protect you from distractions");
            
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private Notification createNotification() {
        Intent notificationIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                this, 0, notificationIntent,
                PendingIntent.FLAG_IMMUTABLE
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle("FocusOS Active")
                .setContentText("Protecting you from distractions")
                .setSmallIcon(android.R.drawable.ic_lock_lock)
                .setContentIntent(pendingIntent)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setOngoing(true)
                .build();
    }

    private void startUsageMonitoring() {
        usageChecker = new Runnable() {
            @Override
            public void run() {
                checkCurrentApp();
                handler.postDelayed(this, 1000); // Check every second
            }
        };
        handler.post(usageChecker);
    }

    private void checkCurrentApp() {
        try {
            UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
            long endTime = System.currentTimeMillis();
            long startTime = endTime - 5000;

            UsageEvents events = usm.queryEvents(startTime, endTime);
            UsageEvents.Event event = new UsageEvents.Event();
            String currentPackage = null;

            while (events.hasNextEvent()) {
                events.getNextEvent(event);
                if (event.getEventType() == UsageEvents.Event.MOVE_TO_FOREGROUND) {
                    currentPackage = event.getPackageName();
                }
            }

            if (currentPackage != null && shouldBlockApp(currentPackage)) {
                // Redirect to FocusOS
                Intent intent = new Intent(this, MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                intent.putExtra("blocked_app", currentPackage);
                startActivity(intent);
            }
        } catch (Exception e) {
            // Handle permission issues gracefully
        }
    }

    private boolean shouldBlockApp(String packageName) {
        // Don't block our own app or system UI
        if (packageName.equals(getPackageName()) ||
            packageName.equals("com.android.systemui")) {
            return false;
        }

        // Check focus mode
        if (focusModeActive) {
            Set<String> allowed = prefs.getStringSet("focus_mode_allowed", new HashSet<>());
            if (!allowed.contains(packageName)) {
                return true;
            }
        }

        // Check blocked apps with time limits
        if (blockedPackages.contains(packageName)) {
            long blockEndTime = prefs.getLong("block_end_" + packageName, 0);
            return System.currentTimeMillis() < blockEndTime;
        }

        return false;
    }

    private void loadBlockedApps() {
        blockedPackages = prefs.getStringSet("blocked_packages", new HashSet<>());
        focusModeActive = prefs.getBoolean("focus_mode_active", false);
    }
}

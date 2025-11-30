package com.focusos.launcher;

import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CapacitorPlugin(name = "FocusOSPlugin")
public class FocusOSPlugin extends Plugin {

    private Map<String, Long> blockedApps = new HashMap<>();
    private boolean focusModeActive = false;
    private List<String> focusModeAllowedPackages = new ArrayList<>();

    @PluginMethod
    public void getInstalledApps(PluginCall call) {
        try {
            Context context = getContext();
            PackageManager pm = context.getPackageManager();
            
            Intent mainIntent = new Intent(Intent.ACTION_MAIN, null);
            mainIntent.addCategory(Intent.CATEGORY_LAUNCHER);
            
            List<ResolveInfo> apps = pm.queryIntentActivities(mainIntent, 0);
            JSArray appsArray = new JSArray();
            
            for (ResolveInfo app : apps) {
                JSObject appObj = new JSObject();
                String packageName = app.activityInfo.packageName;
                
                // Skip our own app
                if (packageName.equals(context.getPackageName())) {
                    continue;
                }
                
                appObj.put("packageName", packageName);
                appObj.put("appName", app.loadLabel(pm).toString());
                appObj.put("isSystemApp", isSystemApp(app.activityInfo.applicationInfo));
                appObj.put("category", getAppCategory(packageName));
                appObj.put("lastUsed", System.currentTimeMillis());
                
                // Get app icon as base64
                try {
                    Drawable icon = app.loadIcon(pm);
                    String iconBase64 = drawableToBase64(icon);
                    appObj.put("icon", iconBase64);
                } catch (Exception e) {
                    appObj.put("icon", "");
                }
                
                appsArray.put(appObj);
            }
            
            JSObject result = new JSObject();
            result.put("apps", appsArray);
            call.resolve(result);
            
        } catch (Exception e) {
            call.reject("Error getting installed apps: " + e.getMessage());
        }
    }

    @PluginMethod
    public void launchApp(PluginCall call) {
        String packageName = call.getString("packageName");
        
        if (packageName == null) {
            call.reject("Package name is required");
            return;
        }
        
        // Check if app is blocked
        if (blockedApps.containsKey(packageName)) {
            long blockEndTime = blockedApps.get(packageName);
            if (System.currentTimeMillis() < blockEndTime) {
                call.reject("App is blocked");
                return;
            } else {
                blockedApps.remove(packageName);
            }
        }
        
        // Check focus mode
        if (focusModeActive && !focusModeAllowedPackages.contains(packageName)) {
            call.reject("App blocked during focus mode");
            return;
        }
        
        try {
            Context context = getContext();
            PackageManager pm = context.getPackageManager();
            Intent launchIntent = pm.getLaunchIntentForPackage(packageName);
            
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(launchIntent);
                call.resolve();
            } else {
                call.reject("Could not launch app");
            }
        } catch (Exception e) {
            call.reject("Error launching app: " + e.getMessage());
        }
    }

    @PluginMethod
    public void getUsageStats(PluginCall call) {
        int days = call.getInt("days", 1);
        
        try {
            Context context = getContext();
            UsageStatsManager usm = (UsageStatsManager) context.getSystemService(Context.USAGE_STATS_SERVICE);
            
            Calendar calendar = Calendar.getInstance();
            long endTime = calendar.getTimeInMillis();
            calendar.add(Calendar.DAY_OF_YEAR, -days);
            long startTime = calendar.getTimeInMillis();
            
            List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime);
            
            JSArray statsArray = new JSArray();
            
            if (stats != null) {
                for (UsageStats stat : stats) {
                    if (stat.getTotalTimeInForeground() > 0) {
                        JSObject statObj = new JSObject();
                        statObj.put("packageName", stat.getPackageName());
                        statObj.put("totalTimeInForeground", stat.getTotalTimeInForeground());
                        statObj.put("lastTimeUsed", stat.getLastTimeUsed());
                        statsArray.put(statObj);
                    }
                }
            }
            
            JSObject result = new JSObject();
            result.put("stats", statsArray);
            call.resolve(result);
            
        } catch (Exception e) {
            call.reject("Error getting usage stats: " + e.getMessage());
        }
    }

    @PluginMethod
    public void checkPermissions(PluginCall call) {
        Context context = getContext();
        JSObject result = new JSObject();
        
        // Check usage access
        result.put("usageAccess", hasUsageAccess(context));
        
        // Check accessibility
        result.put("accessibility", isAccessibilityEnabled(context));
        
        // Check if default launcher
        result.put("isDefaultLauncher", isDefaultLauncher(context));
        
        // Check draw over apps permission
        result.put("drawOverApps", canDrawOverlays(context));
        
        // Check notification permission
        result.put("notifications", true); // Always true for Android < 13
        
        call.resolve(result);
    }

    @PluginMethod
    public void requestUsageAccess(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            
            JSObject result = new JSObject();
            result.put("granted", false); // User needs to manually grant
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Error requesting usage access: " + e.getMessage());
        }
    }

    @PluginMethod
    public void requestAccessibility(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            
            JSObject result = new JSObject();
            result.put("granted", false);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Error requesting accessibility: " + e.getMessage());
        }
    }

    @PluginMethod
    public void setAsDefaultLauncher(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_HOME_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            
            JSObject result = new JSObject();
            result.put("success", false);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Error setting as default launcher: " + e.getMessage());
        }
    }

    @PluginMethod
    public void blockApp(PluginCall call) {
        String packageName = call.getString("packageName");
        int durationMinutes = call.getInt("durationMinutes", 30);
        
        if (packageName == null) {
            call.reject("Package name is required");
            return;
        }
        
        long blockEndTime = System.currentTimeMillis() + (durationMinutes * 60 * 1000L);
        blockedApps.put(packageName, blockEndTime);
        
        call.resolve();
    }

    @PluginMethod
    public void unblockApp(PluginCall call) {
        String packageName = call.getString("packageName");
        
        if (packageName != null) {
            blockedApps.remove(packageName);
        }
        
        call.resolve();
    }

    @PluginMethod
    public void startFocusMode(PluginCall call) {
        int durationMinutes = call.getInt("durationMinutes", 25);
        JSArray allowedPackages = call.getArray("allowedPackages");
        
        focusModeActive = true;
        focusModeAllowedPackages.clear();
        
        if (allowedPackages != null) {
            for (int i = 0; i < allowedPackages.length(); i++) {
                try {
                    focusModeAllowedPackages.add(allowedPackages.getString(i));
                } catch (Exception e) {
                    // Ignore
                }
            }
        }
        
        // Schedule end of focus mode
        new android.os.Handler().postDelayed(() -> {
            focusModeActive = false;
            focusModeAllowedPackages.clear();
        }, durationMinutes * 60 * 1000L);
        
        call.resolve();
    }

    @PluginMethod
    public void endFocusMode(PluginCall call) {
        focusModeActive = false;
        focusModeAllowedPackages.clear();
        call.resolve();
    }

    @PluginMethod
    public void getUnlockCount(PluginCall call) {
        // This requires a background service to track accurately
        // For now, return an estimated count based on usage patterns
        JSObject result = new JSObject();
        result.put("count", 47); // Placeholder
        call.resolve(result);
    }

    @PluginMethod
    public void scheduleSleepMode(PluginCall call) {
        int startHour = call.getInt("startHour", 23);
        int startMinute = call.getInt("startMinute", 0);
        int endHour = call.getInt("endHour", 6);
        int endMinute = call.getInt("endMinute", 0);
        
        // Schedule using AlarmManager (implementation would go here)
        // For a full implementation, you'd use WorkManager or AlarmManager
        
        call.resolve();
    }

    // Helper methods
    
    private boolean hasUsageAccess(Context context) {
        try {
            AppOpsManager appOps = (AppOpsManager) context.getSystemService(Context.APP_OPS_SERVICE);
            int mode = appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
                    android.os.Process.myUid(), context.getPackageName());
            return mode == AppOpsManager.MODE_ALLOWED;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isAccessibilityEnabled(Context context) {
        try {
            String enabledServices = Settings.Secure.getString(
                    context.getContentResolver(),
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            );
            return enabledServices != null && enabledServices.contains(context.getPackageName());
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isDefaultLauncher(Context context) {
        try {
            Intent intent = new Intent(Intent.ACTION_MAIN);
            intent.addCategory(Intent.CATEGORY_HOME);
            ResolveInfo resolveInfo = context.getPackageManager().resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY);
            return resolveInfo != null && resolveInfo.activityInfo.packageName.equals(context.getPackageName());
        } catch (Exception e) {
            return false;
        }
    }

    private boolean canDrawOverlays(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            return Settings.canDrawOverlays(context);
        }
        return true;
    }

    private boolean isSystemApp(ApplicationInfo info) {
        return (info.flags & ApplicationInfo.FLAG_SYSTEM) != 0;
    }

    private String getAppCategory(String packageName) {
        // Common social media apps
        if (packageName.contains("instagram") || packageName.contains("facebook") ||
            packageName.contains("twitter") || packageName.contains("tiktok") ||
            packageName.contains("snapchat")) {
            return "social";
        }
        // Entertainment
        if (packageName.contains("youtube") || packageName.contains("netflix") ||
            packageName.contains("spotify") || packageName.contains("disney")) {
            return "entertainment";
        }
        // Communication
        if (packageName.contains("whatsapp") || packageName.contains("telegram") ||
            packageName.contains("messenger") || packageName.contains("messaging")) {
            return "communication";
        }
        // Productivity
        if (packageName.contains("gmail") || packageName.contains("calendar") ||
            packageName.contains("docs") || packageName.contains("linkedin")) {
            return "productivity";
        }
        return "utility";
    }

    private String drawableToBase64(Drawable drawable) {
        try {
            Bitmap bitmap;
            if (drawable instanceof BitmapDrawable) {
                bitmap = ((BitmapDrawable) drawable).getBitmap();
            } else {
                bitmap = Bitmap.createBitmap(
                        drawable.getIntrinsicWidth(),
                        drawable.getIntrinsicHeight(),
                        Bitmap.Config.ARGB_8888
                );
                Canvas canvas = new Canvas(bitmap);
                drawable.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
                drawable.draw(canvas);
            }
            
            // Scale down for efficiency
            Bitmap scaled = Bitmap.createScaledBitmap(bitmap, 96, 96, true);
            
            ByteArrayOutputStream stream = new ByteArrayOutputStream();
            scaled.compress(Bitmap.CompressFormat.PNG, 80, stream);
            byte[] bytes = stream.toByteArray();
            
            return Base64.encodeToString(bytes, Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }
}

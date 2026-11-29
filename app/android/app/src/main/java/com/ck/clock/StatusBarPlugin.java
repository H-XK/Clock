package com.ck.clock;

import android.content.res.Configuration;
import android.graphics.Color;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 状态栏插件：让手机端状态栏颜色随当前主题背景自适应，
 * 并根据背景明暗自动切换状态栏图标颜色。
 * 仅手机端生效，平板端保持原有透明状态栏不变。
 */
@CapacitorPlugin(name = "StatusBar")
public class StatusBarPlugin extends Plugin {

    @PluginMethod
    public void setColor(PluginCall call) {
        boolean darkIcons = Boolean.TRUE.equals(call.getBoolean("darkIcons", false));

        AppCompatActivity activity = getActivity();
        if (activity == null) {
            call.reject("Activity is not available");
            return;
        }

        // 平板端不处理：维持系统默认的透明状态栏，避免影响平板正常表现
        if (isTablet(activity)) {
            call.resolve();
            return;
        }

        activity.runOnUiThread(() -> {
            try {
                activity.getWindow().setStatusBarColor(Color.TRANSPARENT);
                WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(
                        activity.getWindow(), activity.getWindow().getDecorView());
                if (controller != null) {
                    controller.setAppearanceLightStatusBars(darkIcons);
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("Failed to set status bar appearance", e);
            }
        });
    }

    /**
     * 判断是否为平板：屏幕尺寸达到 large 及以上，或最小宽度不小于 600dp。
     */
    private boolean isTablet(AppCompatActivity activity) {
        Configuration config = activity.getResources().getConfiguration();
        boolean largeScreen = (config.screenLayout & Configuration.SCREENLAYOUT_SIZE_MASK)
                >= Configuration.SCREENLAYOUT_SIZE_LARGE;
        boolean sw600 = config.smallestScreenWidthDp >= 600;
        return largeScreen || sw600;
    }
}
package com.ck.clock;

import android.content.pm.ActivityInfo;

import androidx.appcompat.app.AppCompatActivity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 屏幕方向插件：将设置菜单中的横竖屏切换请求转发给 Android 原生层，
 * 通过 setRequestedOrientation 控制 Activity 的屏幕方向。
 */
@CapacitorPlugin(name = "Orientation")
public class OrientationPlugin extends Plugin {

    private static final String MODE_PORTRAIT = "portrait";
    private static final String MODE_LANDSCAPE = "landscape";

    @PluginMethod
    public void setOrientation(PluginCall call) {
        String mode = call.getString("mode", "auto");
        int orientation = toOrientation(mode);

        AppCompatActivity activity = getActivity();
        if (activity == null) {
            call.reject("Activity is not available");
            return;
        }

        activity.runOnUiThread(() -> {
            try {
                activity.setRequestedOrientation(orientation);
                call.resolve();
            } catch (Exception e) {
                call.reject("Failed to set orientation", e);
            }
        });
    }

    @PluginMethod
    public void getOrientation(PluginCall call) {
        AppCompatActivity activity = getActivity();
        if (activity == null) {
            call.reject("Activity is not available");
            return;
        }

        int requested = activity.getRequestedOrientation();
        String mode = "auto";
        if (requested == ActivityInfo.SCREEN_ORIENTATION_PORTRAIT) {
            mode = MODE_PORTRAIT;
        } else if (requested == ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                || requested == ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE) {
            mode = MODE_LANDSCAPE;
        }

        JSObject ret = new JSObject();
        ret.put("mode", mode);
        call.resolve(ret);
    }

    private int toOrientation(String mode) {
        if (MODE_PORTRAIT.equals(mode)) {
            return ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
        }
        if (MODE_LANDSCAPE.equals(mode)) {
            return ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
        }
        // 自动旋转：交由系统与用户的“自动旋转”开关决定
        return ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
    }
}
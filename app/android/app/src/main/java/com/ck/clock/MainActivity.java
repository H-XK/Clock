package com.ck.clock;

import android.graphics.Color;
import android.os.Bundle;
import android.view.WindowManager;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 注册自定义屏幕方向插件，供前端设置菜单横竖屏切换调用
        registerPlugin(OrientationPlugin.class);
        // 注册状态栏插件，让手机端状态栏颜色随主题背景自适应
        registerPlugin(StatusBarPlugin.class);
        super.onCreate(savedInstanceState);
        // 保持屏幕常亮（应用可见期间不熄屏）
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // 将状态栏与导航栏设为透明，避免沉浸式全屏时顶端透出白板
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        hideSystemBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemBars();
        }
    }

    /**
     * 沉浸式全屏：隐藏系统状态栏与导航栏，让 WebView 内容铺满整个屏幕。
     * 用户从屏幕边缘向内滑动可临时唤出系统栏。
     */
    private void hideSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.hide(WindowInsetsCompat.Type.systemBars());
            controller.setSystemBarsBehavior(
                    WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        }
    }
}
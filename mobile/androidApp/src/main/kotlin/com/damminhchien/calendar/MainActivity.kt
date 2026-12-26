package com.damminhchien.calendar

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.net.toUri
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.lifecycleScope
import com.damminhchien.calendar.settings.SettingsStore
import com.damminhchien.calendar.ui.app.AppActions
import com.damminhchien.calendar.update.ReleaseInfo
import com.damminhchien.calendar.update.UpdateChecker
import com.damminhchien.calendar.update.UpdateNotificationSync
import com.damminhchien.calendar.update.UpdateResult
import com.damminhchien.calendar.whatsnew.WhatsNewStore
import kotlinx.coroutines.launch
import org.koin.android.ext.android.get

class MainActivity : ComponentActivity() {
    /** Bản mới do lần tự kiểm tra tìm thấy, chờ người dùng xem. */
    private var availableUpdate by mutableStateOf<ReleaseInfo?>(null)
    private val updateChecker by lazy { UpdateChecker(appVersion) }
    private val appVersion: String
        get() = packageManager.getPackageInfo(packageName, 0).versionName.orEmpty()

    private val updateNotifications = UpdateNotificationSync(this)

    /** Phiên bản cần báo "Có gì mới"; tính lại mỗi lần tạo Activity cho tới khi người dùng đóng bảng. */
    private var whatsNewVersion by mutableStateOf<String?>(null)
    private val whatsNewStore by lazy { WhatsNewStore(this) }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        whatsNewVersion = appVersion.takeIf { whatsNewStore.shouldShow(it) }
        val store = get<SettingsStore>()
        if (savedInstanceState == null) {
            handleIntent(intent)
            if (store.settings.value.autoCheckUpdate) checkUpdateNow()
        }
        updateNotifications.start(store)
        setContent {
            App(
                appActions = AppActions(
                    appVersion = appVersion,
                    checkUpdate = { updateChecker.check() },
                    availableUpdate = availableUpdate,
                    onDismissUpdate = { availableUpdate = null },
                    whatsNewVersion = whatsNewVersion,
                    onDismissWhatsNew = {
                        whatsNewVersion?.let(whatsNewStore::markSeen)
                        whatsNewVersion = null
                    },
                    openUrl = { url -> startActivity(Intent(Intent.ACTION_VIEW, url.toUri())) },
                ),
            )
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(intent: Intent?) {
        if (intent?.getBooleanExtra(AppIntents.EXTRA_CHECK_UPDATE, false) == true) checkUpdateNow()
    }

    private fun checkUpdateNow() {
        lifecycleScope.launch {
            val result = updateChecker.check()
            if (result is UpdateResult.Available) availableUpdate = result.release
        }
    }
}

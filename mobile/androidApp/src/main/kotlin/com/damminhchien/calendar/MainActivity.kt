package com.damminhchien.calendar

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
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
import com.damminhchien.calendar.weather.LocationProvider
import com.damminhchien.calendar.weather.fetchWeather
import com.damminhchien.calendar.whatsnew.WhatsNewStore
import kotlinx.coroutines.launch
import org.koin.android.ext.android.get

private const val RECHECK_MILLIS = 15 * 60 * 1000L

class MainActivity : ComponentActivity() {
    /** Bản mới do lần tự kiểm tra tìm thấy, chờ người dùng xem. */
    private var availableUpdate by mutableStateOf<ReleaseInfo?>(null)
    private var lastUpdateCheck = 0L
    private val updateChecker by lazy { UpdateChecker(appVersion) }
    private val appVersion: String
        get() = packageManager.getPackageInfo(packageName, 0).versionName.orEmpty()

    private var locationGranted by mutableStateOf(false)
    private val locationProvider by lazy { LocationProvider(applicationContext) }

    /** true khi người dùng vừa bấm "Cho phép": bị hệ thống chặn hỏi lại thì mở cài đặt ứng dụng. */
    private var askedByUser = false
    private val locationPermission = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        locationGranted = granted
        val blocked = !granted && !shouldShowRequestPermissionRationale(Manifest.permission.ACCESS_COARSE_LOCATION)
        if (blocked && askedByUser) openAppSettings()
        askedByUser = false
    }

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
        locationGranted = hasLocationPermission()
        if (savedInstanceState == null) {
            if (!locationGranted) locationPermission.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
            handleIntent(intent)
        }
        updateNotifications.start(store)
        setContent {
            App(
                appActions = AppActions(
                    appVersion = appVersion,
                    locationGranted = locationGranted,
                    onRequestLocation = {
                        askedByUser = true
                        locationPermission.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
                    },
                    currentLocation = { locationProvider.current() },
                    loadWeather = { place -> fetchWeather(place) },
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

    override fun onStart() {
        super.onStart()
        // Mở lại app đang chạy nền cũng hỏi, không chỉ lúc khởi động; cách nhau ít nhất RECHECK_MILLIS.
        val now = SystemClock.elapsedRealtime()
        val due = lastUpdateCheck == 0L || now - lastUpdateCheck >= RECHECK_MILLIS
        if (due && get<SettingsStore>().settings.value.autoCheckUpdate) {
            lastUpdateCheck = now
            checkUpdateNow()
        }
    }

    override fun onResume() {
        super.onResume()
        locationGranted = hasLocationPermission()
    }

    private fun hasLocationPermission(): Boolean =
        checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun openAppSettings() {
        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", packageName, null)))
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

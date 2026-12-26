package com.damminhchien.calendar.weather

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import android.util.Log
import androidx.core.location.LocationManagerCompat
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

private const val TAG = "LocationProvider"
private const val TIMEOUT_MILLIS = 8_000L

/** Vị trí gần đúng hiện tại bằng LocationManager của hệ thống (không cần Google Play Services). */
class LocationProvider(private val context: Context) {
    /** Chỉ gọi khi đã có quyền vị trí; null khi định vị đang tắt hoặc không lấy được. */
    @SuppressLint("MissingPermission")
    suspend fun current(): Coordinates? {
        val manager = context.getSystemService(LocationManager::class.java) ?: return null
        val enabled = manager.getProviders(true)
        return try {
            // Thử lần lượt: có máy bật bộ định vị nhưng bộ đó không trả được vị trí.
            providers().filter { it in enabled }.firstNotNullOfOrNull { provider ->
                withTimeoutOrNull(TIMEOUT_MILLIS) { request(manager, provider) } ?: manager.getLastKnownLocation(provider)
            }?.let { Coordinates(it.latitude, it.longitude) }
        } catch (e: SecurityException) {
            Log.w(TAG, "Không được phép lấy vị trí", e)
            null
        }
    }

    private fun providers(): List<String> = buildList {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) add(LocationManager.FUSED_PROVIDER)
        add(LocationManager.NETWORK_PROVIDER)
        add(LocationManager.GPS_PROVIDER)
    }

    @SuppressLint("MissingPermission")
    private suspend fun request(manager: LocationManager, provider: String): Location? =
        suspendCancellableCoroutine { continuation ->
            val signal = CancellationSignal()
            continuation.invokeOnCancellation { signal.cancel() }
            LocationManagerCompat.getCurrentLocation(manager, provider, signal, context.mainExecutor) { location: Location? ->
                continuation.resume(location)
            }
        }
}

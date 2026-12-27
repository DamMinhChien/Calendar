package com.damminhchien.calendar.ui

import androidx.compose.material3.ColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.graphics.Color

/** Bảng màu lấy nguyên từ giao diện web (components/calendar/calendar.css, lớp `.vn`). */
data class Palette(
    val background: Color,
    val gradientTop: Color,
    val gradientMiddle: Color,
    val surface: Color,
    val ink: Color,
    val inkSoft: Color,
    val muted: Color,
    val line: Color,
    val lineSoft: Color,
    val button: Color,
    val otherMonth: Color,
    val chip: Color,
    val accent: Color,
    val accentTint: Color,
    val onAccent: Color,
    val topBar: Color,
    val hero: Color,
    val heroInk: Color,
    val heroSoft: Color,
    val heroLine: Color,
    val heroAccent: Color,
    val today: Color,
    val todayLine: Color,
    val holidayInk: Color,
    val holidayBack: Color,
    val holidayLine: Color,
    /** Đường nhiệt độ theo giờ. */
    val warm: Color,
    val rain: Color,
)

internal val LightPalette = Palette(
    background = Color(0xFFF4FAF6),
    gradientTop = Color(0xFFE6F3EA),
    gradientMiddle = Color(0xFFF4FAF6),
    surface = Color(0xFFFFFFFF),
    ink = Color(0xFF1B2620),
    inkSoft = Color(0xFF3D4A42),
    muted = Color(0xFF5F6B63),
    line = Color(0xFFDDE5DD),
    lineSoft = Color(0xFFE9EFE9),
    button = Color(0xFFCBD6CC),
    otherMonth = Color(0xFFF0F4EF),
    chip = Color(0xFFEDF2EC),
    accent = Color(0xFF1F7A4D),
    accentTint = Color(0xFFDDF0E3),
    onAccent = Color(0xFFFFFFFF),
    topBar = Color(0xFF1F7A4D),
    hero = Color(0xFFE3F1E8),
    heroInk = Color(0xFF16301F),
    heroSoft = Color(0xFF4B6355),
    heroLine = Color(0xFFB9D3C2),
    heroAccent = Color(0xFF1F7A4D),
    today = Color(0xFFFFE9CF),
    todayLine = Color(0xFFE8C79E),
    holidayInk = Color(0xFF9B1C1C),
    holidayBack = Color(0xFFFDE8E8),
    holidayLine = Color(0xFFF8B4B4),
    warm = Color(0xFFF59E0B),
    rain = Color(0xFF0EA5E9),
)

internal val DarkPalette = Palette(
    background = Color(0xFF111713),
    gradientTop = Color(0xFF16271D),
    gradientMiddle = Color(0xFF111713),
    surface = Color(0xFF18201B),
    ink = Color(0xFFE9F1EB),
    inkSoft = Color(0xFFC5D3C9),
    muted = Color(0xFF9AAA9F),
    line = Color(0xFF2B382F),
    lineSoft = Color(0xFF222D26),
    button = Color(0xFF3B4A40),
    otherMonth = Color(0xFF141B16),
    chip = Color(0xFF222D26),
    accent = Color(0xFF5FC08A),
    accentTint = Color(0xFF1F3A2A),
    onAccent = Color(0xFF0E2417),
    topBar = Color(0xFF1F5C3D),
    hero = Color(0xFF1F3A2A),
    heroInk = Color(0xFFE9F4EC),
    heroSoft = Color(0xFFA9C4B3),
    heroLine = Color(0xFF3B5A47),
    heroAccent = Color(0xFF8FD5AC),
    today = Color(0xFF4A3820),
    todayLine = Color(0xFF7A5C30),
    holidayInk = Color(0xFFFCA5A5),
    holidayBack = Color(0xFF450A0A),
    holidayLine = Color(0xFF7F1D1D),
    warm = Color(0xFFFBBF24),
    rain = Color(0xFF38BDF8),
)

val LocalPalette = compositionLocalOf { LightPalette }

/** Ánh xạ sang Material để hộp thoại, công tắc, nút... cùng một màu với phần tự vẽ. */
internal fun Palette.toColorScheme(dark: Boolean): ColorScheme {
    val base = if (dark) darkColorScheme() else lightColorScheme()
    return base.copy(
        primary = accent,
        onPrimary = onAccent,
        primaryContainer = accentTint,
        onPrimaryContainer = heroInk,
        secondaryContainer = accentTint,
        onSecondaryContainer = heroInk,
        background = background,
        onBackground = ink,
        surface = surface,
        onSurface = ink,
        surfaceVariant = chip,
        onSurfaceVariant = muted,
        surfaceContainerLowest = surface,
        surfaceContainerLow = surface,
        surfaceContainer = surface,
        surfaceContainerHigh = surface,
        surfaceContainerHighest = chip,
        outline = button,
        outlineVariant = line,
    )
}

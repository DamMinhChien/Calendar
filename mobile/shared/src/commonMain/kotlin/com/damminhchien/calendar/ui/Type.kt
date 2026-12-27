package com.damminhchien.calendar.ui

import androidx.compose.material3.Typography
import androidx.compose.runtime.Composable
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.be_vietnam_bold
import calendar.shared.generated.resources.be_vietnam_medium
import calendar.shared.generated.resources.be_vietnam_regular
import calendar.shared.generated.resources.be_vietnam_semibold
import calendar.shared.generated.resources.lora_semibold
import org.jetbrains.compose.resources.Font

/** Lora: chữ có chân cho tên app, tiêu đề tháng và số ngày, như trên web. */
@Composable
internal fun serifFamily(): FontFamily = FontFamily(Font(Res.font.lora_semibold, FontWeight.SemiBold))

/** Be Vietnam Pro cho toàn bộ chữ thường. */
@Composable
internal fun appTypography(): Typography {
    val sans = FontFamily(
        Font(Res.font.be_vietnam_regular, FontWeight.Normal),
        Font(Res.font.be_vietnam_medium, FontWeight.Medium),
        Font(Res.font.be_vietnam_semibold, FontWeight.SemiBold),
        Font(Res.font.be_vietnam_bold, FontWeight.Bold),
    )
    fun TextStyle.sans() = copy(fontFamily = sans)
    return Typography().run {
        copy(
            displayLarge = displayLarge.sans(),
            displayMedium = displayMedium.sans(),
            displaySmall = displaySmall.sans(),
            headlineLarge = headlineLarge.sans(),
            headlineMedium = headlineMedium.sans(),
            headlineSmall = headlineSmall.sans(),
            titleLarge = titleLarge.sans(),
            titleMedium = titleMedium.sans(),
            titleSmall = titleSmall.sans(),
            bodyLarge = bodyLarge.sans(),
            bodyMedium = bodyMedium.sans(),
            bodySmall = bodySmall.sans(),
            labelLarge = labelLarge.sans(),
            labelMedium = labelMedium.sans(),
            labelSmall = labelSmall.sans(),
        )
    }
}

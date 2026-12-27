package com.damminhchien.calendar.ui.app

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.outlined.KeyboardArrowRight
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.calendar_lunar_months
import calendar.shared.generated.resources.calendar_month
import calendar.shared.generated.resources.calendar_month_title
import calendar.shared.generated.resources.calendar_next
import calendar.shared.generated.resources.calendar_previous
import calendar.shared.generated.resources.calendar_today
import calendar.shared.generated.resources.calendar_year
import com.damminhchien.calendar.lunar.canChiYear
import com.damminhchien.calendar.lunar.solarToLunar
import com.damminhchien.calendar.ui.Alpha
import com.damminhchien.calendar.ui.BorderWidth
import com.damminhchien.calendar.ui.ControlSize
import com.damminhchien.calendar.ui.Corner
import com.damminhchien.calendar.ui.FontSize
import com.damminhchien.calendar.ui.LocalPalette
import com.damminhchien.calendar.ui.Spacing
import com.damminhchien.calendar.ui.serifFamily
import com.kizitonwose.calendar.core.minusMonths
import com.kizitonwose.calendar.core.plusMonths
import kotlinx.datetime.YearMonth
import kotlinx.datetime.number
import org.jetbrains.compose.resources.stringResource

private val months = (1..12).toList()

/** Khối xanh đầu cuốn lịch: tên tháng, tháng âm tương ứng, nút lật và hai ô chọn tháng, năm. */
@Composable
internal fun MonthBar(month: YearMonth, years: IntRange, onShow: (YearMonth) -> Unit, onToday: () -> Unit) {
    val palette = LocalPalette.current
    val number = month.month.number
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(topStart = Corner.lg, topEnd = Corner.lg),
        color = palette.topBar,
        contentColor = Color.White,
    ) {
        Column(Modifier.padding(Spacing.xl), verticalArrangement = Arrangement.spacedBy(Spacing.md)) {
            Text(
                stringResource(Res.string.calendar_month_title, number, month.year),
                fontFamily = serifFamily(),
                fontSize = FontSize.month,
            )
            Text(lunarRange(month), fontSize = FontSize.sm, color = Color.White.copy(alpha = Alpha.ON_TOP_BAR))
            // Máy hẹp không đủ một hàng thì hai ô chọn tự xuống dòng thay vì bị cắt chữ.
            FlowRow(horizontalArrangement = Arrangement.spacedBy(Spacing.sm), verticalArrangement = Arrangement.spacedBy(Spacing.sm)) {
                BarButton(onClick = { onShow(month.minusMonths(1)) }) {
                    Icon(Icons.AutoMirrored.Outlined.KeyboardArrowLeft, stringResource(Res.string.calendar_previous))
                }
                BarButton(onClick = onToday, filled = true) {
                    Text(stringResource(Res.string.calendar_today), fontWeight = FontWeight.SemiBold, fontSize = FontSize.sm)
                }
                BarButton(onClick = { onShow(month.plusMonths(1)) }) {
                    Icon(Icons.AutoMirrored.Outlined.KeyboardArrowRight, stringResource(Res.string.calendar_next))
                }
                Picker(stringResource(Res.string.calendar_month, number), months, { stringResource(Res.string.calendar_month, it) }) {
                    onShow(YearMonth(month.year, it))
                }
                Picker(stringResource(Res.string.calendar_year, month.year), years.toList(), { "$it" }) {
                    onShow(YearMonth(it, number))
                }
            }
        }
    }
}

@Composable
private fun lunarRange(month: YearMonth): String {
    val first = solarToLunar(1, month.month.number, month.year)
    val last = solarToLunar(month.numberOfDays, month.month.number, month.year)
    val range = if (first.month == last.month) "${first.month}" else "${first.month} - ${last.month}"
    return stringResource(Res.string.calendar_lunar_months, range, canChiYear(first.year))
}

@Composable
private fun BarButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    filled: Boolean = false,
    content: @Composable () -> Unit,
) {
    val palette = LocalPalette.current
    Surface(
        onClick = onClick,
        modifier = modifier.height(ControlSize.chipHeight).widthIn(min = ControlSize.chipHeight),
        shape = RoundedCornerShape(Corner.sm),
        color = if (filled) Color.White else Color.White.copy(alpha = Alpha.TOP_BAR_CONTROL),
        contentColor = if (filled) palette.topBar else Color.White,
        border = BorderStroke(BorderWidth.thin, Color.White.copy(alpha = Alpha.TOP_BAR_BORDER)),
    ) {
        Box(Modifier.padding(horizontal = Spacing.md), contentAlignment = Alignment.Center) { content() }
    }
}

@Composable
private fun Picker(label: String, values: List<Int>, name: @Composable (Int) -> String, onPick: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        BarButton(onClick = { open = true }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(label, fontSize = FontSize.sm, fontWeight = FontWeight.Medium, maxLines = 1)
                Icon(Icons.Outlined.ExpandMore, contentDescription = null)
            }
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            values.forEach { value ->
                DropdownMenuItem(
                    text = { Text(name(value)) },
                    onClick = {
                        open = false
                        onPick(value)
                    },
                )
            }
        }
    }
}

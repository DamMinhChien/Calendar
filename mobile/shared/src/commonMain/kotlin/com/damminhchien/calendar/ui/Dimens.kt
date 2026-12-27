package com.damminhchien.calendar.ui

import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/*
 * Kích thước dùng chung cho mọi màn và app. Cần số mới thì thêm vào đây, không viết thẳng `N.dp` / `N.sp`
 * trong composable, để đổi một chỗ là đồng bộ cả app.
 */

/** Khoảng cách: padding, khoảng hở giữa các phần tử (lưới 4 dp, thêm bậc 2 và 6 cho chỗ chật). */
object Spacing {
    val xxs = 2.dp
    val xs = 4.dp
    val sm = 6.dp
    val md = 8.dp
    val lg = 12.dp
    val xl = 16.dp
    val xxl = 20.dp
    val xxxl = 24.dp
    val huge = 32.dp
}

/** Bo góc của thẻ, nút, ô. */
object Corner {
    val xxs = 2.dp
    val xs = 6.dp
    val sm = 8.dp
    val md = 12.dp
    val lg = 16.dp
    val xl = 18.dp
    val xxl = 24.dp
    val xxxl = 28.dp
}

/** Cỡ biểu tượng. */
object IconSize {
    val sm = 14.dp
    val md = 16.dp
    val lg = 22.dp
    val xl = 24.dp
    val xxl = 28.dp
}

/** Kích thước vùng chạm và ô biểu tượng. */
object ControlSize {
    val touchTarget = 48.dp
    val touchTargetCompact = 44.dp
    val iconBox = 40.dp
    val chipHeight = 34.dp
    val badgeLarge = 30.dp
    val badgeSmall = 26.dp

    /** Rộng cố định của nhãn MỚI / CHỈNH / SỬA để chữ các dòng thẳng cột. */
    val tagWidth = 60.dp

    val logo = 36.dp
    val headerButton = 38.dp
    val dayCell = 74.dp
    val rings = 20.dp
    val hourChart = 96.dp
    val dayColumn = 72.dp
}

/** Độ dày viền: thường và nổi bật (mục đang chọn). */
object BorderWidth {
    val thin = 1.dp
    val medium = 1.5.dp
    val thick = 3.dp
}

/** Cỡ chữ cố định. */
object FontSize {
    val xxs = 10.sp
    val xs = 11.sp
    val sm = 12.sp
    val md = 13.sp
    val lg = 14.sp
    val xl = 15.sp
    val xxl = 16.sp
    val title = 18.sp
    val heading = 20.sp
    val emoji = 26.sp
    val emojiLarge = 28.sp
    val display = 30.sp
    val month = 24.sp
    val lunarBig = 34.sp
    val dayBig = 48.sp
    val temperature = 40.sp
    val sticker = 34.sp
}

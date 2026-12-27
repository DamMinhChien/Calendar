package com.damminhchien.calendar.ui.app

import calendar.shared.generated.resources.Res
import calendar.shared.generated.resources.whats_new_0_1_0_1
import calendar.shared.generated.resources.whats_new_0_2_0_1
import calendar.shared.generated.resources.whats_new_0_2_0_2
import calendar.shared.generated.resources.whats_new_0_2_1_1
import calendar.shared.generated.resources.whats_new_0_2_1_2
import org.jetbrains.compose.resources.StringResource

internal enum class ChangeKind { NEW, TWEAK, FIX }

internal data class Change(val kind: ChangeKind, val text: StringResource)

/**
 * Ghi chú thay đổi theo từng phiên bản (khóa là `versionName`). Phát hành bản mới thì thêm một mục ở đây kèm chuỗi
 * `whats_new_<phiên bản>_<n>` trong `values/whats_new.xml` và `values-en/whats_new.xml`. Bản không có mục thì
 * không hiện bảng.
 */
private val CATALOG: Map<String, List<Change>> = mapOf(
    "0.2.1" to listOf(
        Change(ChangeKind.FIX, Res.string.whats_new_0_2_1_1),
        Change(ChangeKind.TWEAK, Res.string.whats_new_0_2_1_2),
    ),
    "0.2.0" to listOf(
        Change(ChangeKind.TWEAK, Res.string.whats_new_0_2_0_1),
        Change(ChangeKind.NEW, Res.string.whats_new_0_2_0_2),
    ),
    "0.1.0" to listOf(
        Change(ChangeKind.NEW, Res.string.whats_new_0_1_0_1),
    ),
)

internal fun whatsNewFor(version: String): List<Change>? = CATALOG[version]

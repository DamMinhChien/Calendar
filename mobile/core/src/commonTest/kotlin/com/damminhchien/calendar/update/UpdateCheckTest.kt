package com.damminhchien.calendar.update

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class UpdateCheckTest {
    private val json = """
        [{"tag_name":"v9.0.0","html_url":"https://x/web","draft":false,"prerelease":false,"assets":[]},
         {"tag_name":"app-v1.3.0","html_url":"https://x/draft","draft":true,"prerelease":false,"assets":[]},
         {"tag_name":"app-v1.1.0","html_url":"https://x/old","draft":false,"prerelease":false,"assets":[]},
         {"tag_name":"app-v1.2.0","html_url":"https://x/new","body":"- Sửa lỗi","draft":false,"prerelease":false,
          "assets":[{"name":"notes.txt","browser_download_url":"https://x/notes.txt"},
                    {"name":"calendar-1.2.0.apk","browser_download_url":"https://x/calendar-1.2.0.apk"}]}]
    """.trimIndent()

    @Test
    fun `so sánh theo số chứ không theo chữ`() {
        assertTrue(isNewerVersion("1.10.0", "1.9.0"))
        assertFalse(isNewerVersion("1.0", "1.0.0"))
        assertFalse(isNewerVersion("nightly", "1.0.0"))
    }

    @Test
    fun `chọn bản app mới nhất và bỏ qua tag của web hay bản nháp`() {
        val result = checkReleases(json, "1.0.0") as UpdateResult.Available
        assertEquals("1.2.0", result.release.version)
        assertEquals("https://x/calendar-1.2.0.apk", result.release.apkUrl)
        assertEquals("• Sửa lỗi", result.release.notes)
    }

    @Test
    fun `đang ở bản mới nhất hoặc chưa phát hành bản nào`() {
        assertEquals(UpdateResult.UpToDate, checkReleases(json, "1.2.0"))
        assertEquals(UpdateResult.UpToDate, checkReleases("[]", "0.1.0"))
    }

    @Test
    fun `JSON hỏng thì báo lỗi`() {
        assertNull(parseAppReleases("không phải json"))
        assertEquals(UpdateResult.Failed, checkReleases("""{"message":"Not Found"}""", "1.0.0"))
    }
}

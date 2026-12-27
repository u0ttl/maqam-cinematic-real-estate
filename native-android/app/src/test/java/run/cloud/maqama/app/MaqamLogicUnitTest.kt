package run.cloud.maqama.app

import com.google.gson.Gson
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import run.cloud.maqama.app.data.remote.NetworkClient
import run.cloud.maqama.app.data.remote.ProjectDto
import run.cloud.maqama.app.data.remote.UnitDto
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.statusLabel
import run.cloud.maqama.app.ui.components.unitTypeLabel

class MaqamLogicUnitTest {
    private val gson = Gson()

    @Test
    fun resolveMediaUrl_handlesRelativeAndAbsolutePaths() {
        assertEquals(
            "https://maqama.cloud.run/images/hero-golden-hour.webp",
            NetworkClient.resolveMediaUrl("/images/hero-golden-hour.webp")
        )
        assertEquals(
            "https://example.com/pic.webp",
            NetworkClient.resolveMediaUrl("https://example.com/pic.webp")
        )
        assertEquals("", NetworkClient.resolveMediaUrl(""))
    }

    @Test
    fun formatUsd_formatsWholeDollars() {
        assertEquals("$5,950,000", formatUsd(5950000L))
        assertEquals("$2,650,000", formatUsd(2650000L))
    }

    @Test
    fun localizationHelpers_returnArabicAndEnglishLabels() {
        assertEquals("متاحة", statusLabel("ar", "available"))
        assertEquals("Available", statusLabel("en", "available"))
        assertEquals("فيلا", unitTypeLabel("ar", "villa"))
        assertEquals("Penthouse", unitTypeLabel("en", "penthouse"))
    }

    @Test
    fun dtoParsing_matchesLiveServerJsonSchema() {
        val sampleProject = """
            {"id":1,"slug":"cliff-pavilions","name_ar":"أجنحة الجرف","name_en":"Cliff Pavilions","starting_price":4850000,"hero_image":"/images/hero-golden-hour.webp","sort_order":1}
        """.trimIndent()
        val p = gson.fromJson(sampleProject, ProjectDto::class.java)
        assertEquals("cliff-pavilions", p.slug)
        assertEquals(4850000L, p.startingPrice)

        val sampleUnit = """
            {"id":1,"code":"CP-01","project_id":1,"project_slug":"cliff-pavilions","title_ar":"جناح","title_en":"Pavilion","type":"villa","status":"available","price":5950000,"area_sqm":680,"terrace_sqm":240,"bedrooms":5,"bathrooms":6,"floor":1}
        """.trimIndent()
        val u = gson.fromJson(sampleUnit, UnitDto::class.java)
        assertEquals("CP-01", u.code)
        assertEquals(680, u.areaSqm)
        assertTrue(u.price > 0)
    }

    @Test
    fun buildConfig_targetsProductionHttpsAndPreservesPackageId() {
        assertEquals("run.cloud.maqama.app", BuildConfig.APPLICATION_ID)
        assertEquals(4, BuildConfig.VERSION_CODE)
        assertEquals("5.0.0", BuildConfig.VERSION_NAME)
        assertTrue(BuildConfig.API_BASE_URL.startsWith("https://"))
    }
}

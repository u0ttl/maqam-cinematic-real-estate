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
    fun bookingAndInquiryDtos_serializeAndParseServerResponses() {
        val inqJson = gson.toJson(
            run.cloud.maqama.app.data.remote.InquiryRequestDto(
                fullName = "Test User",
                email = "test@example.com",
                phone = "+967770000000",
                topic = "residence",
                unitCode = "CP-01",
                message = "Interested in a private architectural viewing."
            )
        )
        assertTrue(inqJson.contains("\"full_name\":\"Test User\""))
        assertTrue(inqJson.contains("\"unit_code\":\"CP-01\""))

        val tourJson = gson.toJson(
            run.cloud.maqama.app.data.remote.TourRequestDto(
                fullName = "Test User",
                email = "test@example.com",
                phone = "+967770000000",
                tourType = "private",
                preferredDate = "2027-01-20",
                preferredTime = "16:30",
                projectSlug = "cliff-pavilions",
                unitCode = "CP-01",
                notes = "Sunset viewing"
            )
        )
        assertTrue(tourJson.contains("\"tour_type\":\"private\""))
        assertTrue(tourJson.contains("\"preferred_date\":\"2027-01-20\""))

        val res = gson.fromJson("""{"id":42,"status":"pending"}""", run.cloud.maqama.app.data.remote.SubmissionResponseDto::class.java)
        assertEquals(42, res.id)
        assertEquals("pending", res.status)
    }

    @Test
    fun releaseManifest_parsesBetaFieldsSafely() {
        val raw = """
            {"versionName":"5.0.0-beta","versionCode":4,"releaseDate":"2026-12-27","downloadUrl":"https://github.com/u0ttl/maqam-cinematic-real-estate/raw/android-releases/v5.0.0-beta/MAQAM-V5.0.0-native-release.apk","fileSizeLabel":"3.5 MB","sha256":"abc123","changelog":{"ar":["ميزة ١"],"en":["Feature 1"]}}
        """.trimIndent()
        val m = gson.fromJson(raw, run.cloud.maqama.app.data.remote.ReleaseManifestDto::class.java)
        assertEquals("5.0.0-beta", m.versionName)
        assertEquals(4, m.versionCode)
        assertEquals(1, m.changelog.ar.size)
    }

    @Test
    fun buildConfig_targetsProductionHttpsAndPreservesPackageId() {
        assertEquals("run.cloud.maqama.app", BuildConfig.APPLICATION_ID)
        assertEquals(6, BuildConfig.VERSION_CODE)
        assertEquals("5.2.0", BuildConfig.VERSION_NAME)
        assertTrue(BuildConfig.API_BASE_URL.startsWith("https://"))
    }

    @Test
    fun classifyHttpCode_separatesReceivedRetryAndCorrection() {
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RECEIVED, run.cloud.maqama.app.data.repository.classifyHttpCode(200))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RECEIVED, run.cloud.maqama.app.data.repository.classifyHttpCode(201))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.NEEDS_CORRECTION, run.cloud.maqama.app.data.repository.classifyHttpCode(400))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.NEEDS_CORRECTION, run.cloud.maqama.app.data.repository.classifyHttpCode(409))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.NEEDS_CORRECTION, run.cloud.maqama.app.data.repository.classifyHttpCode(422))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RETRY_WITH_BACKOFF, run.cloud.maqama.app.data.repository.classifyHttpCode(408))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RETRY_WITH_BACKOFF, run.cloud.maqama.app.data.repository.classifyHttpCode(429))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RETRY_WITH_BACKOFF, run.cloud.maqama.app.data.repository.classifyHttpCode(500))
        assertEquals(run.cloud.maqama.app.data.repository.RetryDisposition.RETRY_WITH_BACKOFF, run.cloud.maqama.app.data.repository.classifyHttpCode(503))
    }
}


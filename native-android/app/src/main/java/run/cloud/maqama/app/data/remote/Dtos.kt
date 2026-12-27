package run.cloud.maqama.app.data.remote

import com.google.gson.annotations.SerializedName

data class LocalizedPairDto(
    val ar: String = "",
    val en: String = ""
)

data class ProjectDto(
    val id: Int,
    val slug: String,
    @SerializedName("name_ar") val nameAr: String,
    @SerializedName("name_en") val nameEn: String,
    @SerializedName("tagline_ar") val taglineAr: String = "",
    @SerializedName("tagline_en") val taglineEn: String = "",
    @SerializedName("description_ar") val descriptionAr: String = "",
    @SerializedName("description_en") val descriptionEn: String = "",
    @SerializedName("location_ar") val locationAr: String = "",
    @SerializedName("location_en") val locationEn: String = "",
    @SerializedName("architecture_style_ar") val architectureStyleAr: String = "",
    @SerializedName("architecture_style_en") val architectureStyleEn: String = "",
    @SerializedName("total_units") val totalUnits: Int = 0,
    @SerializedName("floors_label_ar") val floorsLabelAr: String = "",
    @SerializedName("floors_label_en") val floorsLabelEn: String = "",
    @SerializedName("completion_year") val completionYear: String = "",
    @SerializedName("starting_price") val startingPrice: Long = 0L,
    @SerializedName("hero_image") val heroImage: String = "",
    val gallery: List<String> = emptyList(),
    val highlights: List<LocalizedPairDto> = emptyList(),
    @SerializedName("masterplan_x") val masterplanX: Double = 50.0,
    @SerializedName("masterplan_y") val masterplanY: Double = 50.0,
    @SerializedName("sort_order") val sortOrder: Int = 0
)

data class UnitDto(
    val id: Int,
    val code: String,
    @SerializedName("project_id") val projectId: Int,
    @SerializedName("project_slug") val projectSlug: String = "",
    @SerializedName("project_name_ar") val projectNameAr: String = "",
    @SerializedName("project_name_en") val projectNameEn: String = "",
    @SerializedName("title_ar") val titleAr: String,
    @SerializedName("title_en") val titleEn: String,
    val type: String = "residence",
    val status: String = "available",
    val price: Long = 0L,
    @SerializedName("area_sqm") val areaSqm: Int = 0,
    @SerializedName("terrace_sqm") val terraceSqm: Int = 0,
    val bedrooms: Int = 0,
    val bathrooms: Int = 0,
    val floor: Int = 0,
    @SerializedName("orientation_ar") val orientationAr: String = "",
    @SerializedName("orientation_en") val orientationEn: String = "",
    @SerializedName("view_ar") val viewAr: String = "",
    @SerializedName("view_en") val viewEn: String = "",
    @SerializedName("summary_ar") val summaryAr: String = "",
    @SerializedName("summary_en") val summaryEn: String = "",
    @SerializedName("hero_image") val heroImage: String = "",
    val gallery: List<String> = emptyList(),
    val features: List<LocalizedPairDto> = emptyList(),
    @SerializedName("model_zone") val modelZone: String = ""
)

data class AmenityDto(
    val id: Int,
    val slug: String,
    @SerializedName("category_ar") val categoryAr: String = "",
    @SerializedName("category_en") val categoryEn: String = "",
    @SerializedName("title_ar") val titleAr: String,
    @SerializedName("title_en") val titleEn: String,
    @SerializedName("description_ar") val descriptionAr: String = "",
    @SerializedName("description_en") val descriptionEn: String = "",
    @SerializedName("hours_ar") val hoursAr: String = "",
    @SerializedName("hours_en") val hoursEn: String = "",
    val image: String = "",
    @SerializedName("sort_order") val sortOrder: Int = 0
)

data class MaterialDto(
    val id: Int,
    val slug: String,
    @SerializedName("name_ar") val nameAr: String,
    @SerializedName("name_en") val nameEn: String,
    @SerializedName("origin_ar") val originAr: String = "",
    @SerializedName("origin_en") val originEn: String = "",
    @SerializedName("finish_ar") val finishAr: String = "",
    @SerializedName("finish_en") val finishEn: String = "",
    @SerializedName("application_ar") val applicationAr: String = "",
    @SerializedName("application_en") val applicationEn: String = "",
    @SerializedName("swatch_hex") val swatchHex: String = "#B8935A",
    val image: String = "",
    @SerializedName("sort_order") val sortOrder: Int = 0
)

data class InquiryRequestDto(
    @SerializedName("full_name") val fullName: String,
    val email: String,
    val phone: String = "",
    val topic: String = "general",
    @SerializedName("unit_code") val unitCode: String = "",
    val message: String
)

data class TourRequestDto(
    @SerializedName("full_name") val fullName: String,
    val email: String,
    val phone: String,
    @SerializedName("tour_type") val tourType: String,
    @SerializedName("preferred_date") val preferredDate: String,
    @SerializedName("preferred_time") val preferredTime: String,
    @SerializedName("project_slug") val projectSlug: String = "",
    @SerializedName("unit_code") val unitCode: String = "",
    val notes: String = ""
)

data class SubmissionResponseDto(
    val id: Int,
    val status: String
)

data class ReleaseChangelogDto(
    val ar: List<String> = emptyList(),
    val en: List<String> = emptyList()
)

data class ReleaseManifestDto(
    val versionName: String = "4.3.0",
    val versionCode: Int = 3,
    val releaseDate: String = "",
    val downloadUrl: String = "",
    val fileSizeLabel: String = "",
    val sha256: String = "",
    val signingCertSha256: String = "",
    val minimumSupportedVersion: String = "4.2.0",
    val changelog: ReleaseChangelogDto = ReleaseChangelogDto()
)

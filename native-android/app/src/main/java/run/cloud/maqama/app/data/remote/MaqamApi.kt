package run.cloud.maqama.app.data.remote

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Path
import run.cloud.maqama.app.BuildConfig
import java.util.concurrent.TimeUnit

interface MaqamApi {
    @GET("api/projects")
    suspend fun getProjects(): List<ProjectDto>

    @GET("api/units")
    suspend fun getUnits(): List<UnitDto>

    @GET("api/units/{code}")
    suspend fun getUnit(@Path("code") code: String): UnitDto

    @GET("api/amenities")
    suspend fun getAmenities(): List<AmenityDto>

    @GET("api/materials")
    suspend fun getMaterials(): List<MaterialDto>

    @GET("api/content")
    suspend fun getContent(): Map<String, LocalizedPairDto>

    @POST("api/inquiries")
    suspend fun submitInquiry(
        @Body request: InquiryRequestDto,
        @Header("Idempotency-Key") idempotencyKey: String? = null
    ): SubmissionResponseDto

    @POST("api/tours")
    suspend fun submitTour(
        @Body request: TourRequestDto,
        @Header("Idempotency-Key") idempotencyKey: String? = null
    ): SubmissionResponseDto

    @GET("release.json")
    suspend fun getReleaseManifest(): ReleaseManifestDto
}

object NetworkClient {
    val api: MaqamApi by lazy {
        val logging = HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC else HttpLoggingInterceptor.Level.NONE
        }
        val okHttp = OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(20, TimeUnit.SECONDS)
            .writeTimeout(20, TimeUnit.SECONDS)
            .addInterceptor { chain ->
                val req = chain.request().newBuilder()
                    .header("Origin", "https://localhost")
                    .header("Accept", "application/json")
                    .header("User-Agent", "MAQAM-Native-Android/${BuildConfig.VERSION_NAME}")
                    .build()
                chain.proceed(req)
            }
            .addInterceptor(logging)
            .build()

        Retrofit.Builder()
            .baseUrl(BuildConfig.API_BASE_URL)
            .client(okHttp)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(MaqamApi::class.java)
    }

    fun resolveMediaUrl(path: String): String {
        if (path.isBlank()) return ""
        return if (path.startsWith("http://") || path.startsWith("https://")) {
            path
        } else {
            BuildConfig.APP_SITE_URL + (if (path.startsWith("/")) path else "/$path")
        }
    }
}

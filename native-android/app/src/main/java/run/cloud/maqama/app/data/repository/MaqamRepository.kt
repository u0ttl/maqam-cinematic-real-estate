package run.cloud.maqama.app.data.repository

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import com.google.gson.Gson
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.Flow
import run.cloud.maqama.app.data.local.AmenityEntity
import run.cloud.maqama.app.data.local.AppPrefsState
import run.cloud.maqama.app.data.local.MaqamDatabase
import run.cloud.maqama.app.data.local.MaterialEntity
import run.cloud.maqama.app.data.local.NotificationEntity
import run.cloud.maqama.app.data.local.PendingRequestEntity
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.data.local.UserPreferences
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.NetworkClient
import run.cloud.maqama.app.data.remote.ReleaseManifestDto
import run.cloud.maqama.app.data.remote.TourRequestDto
import run.cloud.maqama.app.sync.PendingSyncWorker
import java.security.MessageDigest

sealed class SubmitOutcome {
    data class Confirmed(val serverId: Int, val status: String) : SubmitOutcome()
    data object QueuedOffline : SubmitOutcome()
    data object DuplicatePrevented : SubmitOutcome()
    data class Failed(val messageAr: String, val messageEn: String) : SubmitOutcome()
}

class MaqamRepository(
    private val context: Context,
    private val db: MaqamDatabase,
    val prefs: UserPreferences
) {
    private val dao = db.dao()
    private val api = NetworkClient.api
    private val gson = Gson()

    val projects: Flow<List<ProjectEntity>> = dao.observeProjects()
    val units: Flow<List<UnitEntity>> = dao.observeUnits()
    val amenities: Flow<List<AmenityEntity>> = dao.observeAmenities()
    val materials: Flow<List<MaterialEntity>> = dao.observeMaterials()
    val notifications: Flow<List<NotificationEntity>> = dao.observeNotifications()
    val unreadNotifications: Flow<Int> = dao.observeUnreadCount()
    val pendingRequests: Flow<List<PendingRequestEntity>> = dao.observeAllPendingRequests()
    val prefsState: Flow<AppPrefsState> = prefs.state

    fun observeUnit(code: String): Flow<UnitEntity?> = dao.observeUnit(code)

    fun isOnline(): Boolean {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return false
        val net = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(net) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    suspend fun seedWelcomeNotificationIfEmpty(currentNotifCount: Int) {
        if (currentNotifCount == 0) {
            dao.insertNotification(
                NotificationEntity(
                    titleAr = "مرحباً بك في مَقَام V5 الأصلي",
                    titleEn = "Welcome to MAQAM V5 Native",
                    bodyAr = "هذا التطبيق يعرض نموذجاً عقارياً سينمائياً تصورياً متزامناً مع الخادم الحي maqama.cloud.run.",
                    bodyEn = "Conceptual cinematic real estate showcase synced live with maqama.cloud.run.",
                    createdAtMs = System.currentTimeMillis()
                )
            )
        }
    }

    suspend fun refreshCatalog(): Result<Unit> = runCatching {
        coroutineScope {
            val projDeferred = async { api.getProjects() }
            val unitsDeferred = async { api.getUnits() }
            val amenitiesDeferred = async { api.getAmenities() }
            val materialsDeferred = async { api.getMaterials() }

            val projectsDto = projDeferred.await()
            val unitsDto = unitsDeferred.await()
            val amenitiesDto = amenitiesDeferred.await()
            val materialsDto = materialsDeferred.await()

            dao.upsertProjects(projectsDto.map {
                ProjectEntity(
                    slug = it.slug,
                    id = it.id,
                    nameAr = it.nameAr,
                    nameEn = it.nameEn,
                    taglineAr = it.taglineAr,
                    taglineEn = it.taglineEn,
                    descriptionAr = it.descriptionAr,
                    descriptionEn = it.descriptionEn,
                    locationAr = it.locationAr,
                    locationEn = it.locationEn,
                    architectureStyleAr = it.architectureStyleAr,
                    architectureStyleEn = it.architectureStyleEn,
                    totalUnits = it.totalUnits,
                    floorsLabelAr = it.floorsLabelAr,
                    floorsLabelEn = it.floorsLabelEn,
                    completionYear = it.completionYear,
                    startingPrice = it.startingPrice,
                    heroImage = NetworkClient.resolveMediaUrl(it.heroImage),
                    galleryJson = gson.toJson(it.gallery.map { g -> NetworkClient.resolveMediaUrl(g) }),
                    highlightsJson = gson.toJson(it.highlights),
                    masterplanX = it.masterplanX,
                    masterplanY = it.masterplanY,
                    sortOrder = it.sortOrder
                )
            })

            dao.upsertUnits(unitsDto.map {
                UnitEntity(
                    code = it.code,
                    id = it.id,
                    projectId = it.projectId,
                    projectSlug = it.projectSlug,
                    projectNameAr = it.projectNameAr,
                    projectNameEn = it.projectNameEn,
                    titleAr = it.titleAr,
                    titleEn = it.titleEn,
                    type = it.type,
                    status = it.status,
                    price = it.price,
                    areaSqm = it.areaSqm,
                    terraceSqm = it.terraceSqm,
                    bedrooms = it.bedrooms,
                    bathrooms = it.bathrooms,
                    floor = it.floor,
                    orientationAr = it.orientationAr,
                    orientationEn = it.orientationEn,
                    viewAr = it.viewAr,
                    viewEn = it.viewEn,
                    summaryAr = it.summaryAr,
                    summaryEn = it.summaryEn,
                    heroImage = NetworkClient.resolveMediaUrl(it.heroImage),
                    galleryJson = gson.toJson(it.gallery.map { g -> NetworkClient.resolveMediaUrl(g) }),
                    featuresJson = gson.toJson(it.features),
                    modelZone = it.modelZone
                )
            })

            dao.upsertAmenities(amenitiesDto.map {
                AmenityEntity(
                    slug = it.slug,
                    id = it.id,
                    categoryAr = it.categoryAr,
                    categoryEn = it.categoryEn,
                    titleAr = it.titleAr,
                    titleEn = it.titleEn,
                    descriptionAr = it.descriptionAr,
                    descriptionEn = it.descriptionEn,
                    hoursAr = it.hoursAr,
                    hoursEn = it.hoursEn,
                    image = NetworkClient.resolveMediaUrl(it.image),
                    sortOrder = it.sortOrder
                )
            })

            dao.upsertMaterials(materialsDto.map {
                MaterialEntity(
                    slug = it.slug,
                    id = it.id,
                    nameAr = it.nameAr,
                    nameEn = it.nameEn,
                    originAr = it.originAr,
                    originEn = it.originEn,
                    finishAr = it.finishAr,
                    finishEn = it.finishEn,
                    applicationAr = it.applicationAr,
                    applicationEn = it.applicationEn,
                    swatchHex = it.swatchHex,
                    image = NetworkClient.resolveMediaUrl(it.image),
                    sortOrder = it.sortOrder
                )
            })

            prefs.setLastSyncMs(System.currentTimeMillis())
        }
    }

    private fun hashKey(value: String): String {
        val md = MessageDigest.getInstance("SHA-256")
        return md.digest(value.toByteArray()).joinToString("") { "%02x".format(it) }.take(24)
    }

    private val inFlightKeys = java.util.Collections.synchronizedSet(mutableSetOf<String>())

    suspend fun submitInquiry(dto: InquiryRequestDto): SubmitOutcome {
        val key = hashKey("inq|${dto.email.lowercase()}|${dto.unitCode}|${dto.message.trim()}")
        if (dao.countByIdempotencyKey(key) > 0 || !inFlightKeys.add(key)) {
            return SubmitOutcome.DuplicatePrevented
        }

        if (isOnline()) {
            return try {
                val res = api.submitInquiry(dto)
                dao.insertPendingRequest(
                    PendingRequestEntity(
                        idempotencyKey = key,
                        kind = "inquiry",
                        payloadJson = gson.toJson(dto),
                        summaryAr = "استفسار مؤكد #${res.id}: ${dto.unitCode.ifBlank { "عام" }}",
                        summaryEn = "Confirmed inquiry #${res.id}: ${dto.unitCode.ifBlank { "General" }}",
                        createdAtMs = System.currentTimeMillis(),
                        status = "synced"
                    )
                )
                dao.insertNotification(
                    NotificationEntity(
                        titleAr = "تم استلام استفسارك بنجاح",
                        titleEn = "Inquiry confirmed",
                        bodyAr = "سجّل الخادم استفسارك برقم #${res.id}.",
                        bodyEn = "Your inquiry was saved by the server (#${res.id}).",
                        createdAtMs = System.currentTimeMillis()
                    )
                )
                SubmitOutcome.Confirmed(res.id, res.status)
            } catch (e: Exception) {
                SubmitOutcome.Failed(
                    messageAr = "تعذر تأكيد الاستفسار من الخادم. تأكد من صحة البيانات أو حاول مجدداً.",
                    messageEn = "Server could not confirm the inquiry. Please check fields and retry."
                )
            } finally {
                inFlightKeys.remove(key)
            }
        } else {
            return try {
                dao.insertPendingRequest(
                    PendingRequestEntity(
                        idempotencyKey = key,
                        kind = "inquiry",
                        payloadJson = gson.toJson(dto),
                        summaryAr = "استفسار: ${dto.unitCode.ifBlank { "عام" }}",
                        summaryEn = "Inquiry: ${dto.unitCode.ifBlank { "General" }}",
                        createdAtMs = System.currentTimeMillis()
                    )
                )
                PendingSyncWorker.enqueue(context)
                SubmitOutcome.QueuedOffline
            } finally {
                inFlightKeys.remove(key)
            }
        }
    }

    suspend fun submitTour(dto: TourRequestDto): SubmitOutcome {
        val key = hashKey("tour|${dto.email.lowercase()}|${dto.preferredDate}|${dto.preferredTime}|${dto.unitCode}")
        if (dao.countByIdempotencyKey(key) > 0 || !inFlightKeys.add(key)) {
            return SubmitOutcome.DuplicatePrevented
        }

        if (isOnline()) {
            return try {
                val res = api.submitTour(dto)
                dao.insertPendingRequest(
                    PendingRequestEntity(
                        idempotencyKey = key,
                        kind = "tour",
                        payloadJson = gson.toJson(dto),
                        summaryAr = "حجز جولة مؤكد #${res.id}: ${dto.preferredDate}",
                        summaryEn = "Confirmed tour #${res.id}: ${dto.preferredDate}",
                        createdAtMs = System.currentTimeMillis(),
                        status = "synced"
                    )
                )
                dao.insertNotification(
                    NotificationEntity(
                        titleAr = "تم تأكيد طلب الجولة",
                        titleEn = "Tour booking confirmed",
                        bodyAr = "تم تسجيل موعدك (${dto.preferredDate} · ${dto.preferredTime}) برقم #${res.id}.",
                        bodyEn = "Scheduled slot (${dto.preferredDate} · ${dto.preferredTime}) recorded (#${res.id}).",
                        createdAtMs = System.currentTimeMillis()
                    )
                )
                SubmitOutcome.Confirmed(res.id, res.status)
            } catch (e: Exception) {
                SubmitOutcome.Failed(
                    messageAr = "تعذر تأكيد حجز الجولة من الخادم. تأكد من صحة الحقول وحاول مجدداً.",
                    messageEn = "Server could not confirm the tour booking. Please verify fields and retry."
                )
            } finally {
                inFlightKeys.remove(key)
            }
        } else {
            return try {
                dao.insertPendingRequest(
                    PendingRequestEntity(
                        idempotencyKey = key,
                        kind = "tour",
                        payloadJson = gson.toJson(dto),
                        summaryAr = "حجز جولة: ${dto.preferredDate}",
                        summaryEn = "Tour: ${dto.preferredDate}",
                        createdAtMs = System.currentTimeMillis()
                    )
                )
                PendingSyncWorker.enqueue(context)
                SubmitOutcome.QueuedOffline
            } finally {
                inFlightKeys.remove(key)
            }
        }
    }

    suspend fun fetchReleaseManifest(): Result<ReleaseManifestDto> = runCatching {
        api.getReleaseManifest()
    }

    suspend fun markAllNotificationsRead() {
        dao.markAllNotificationsRead()
    }
}

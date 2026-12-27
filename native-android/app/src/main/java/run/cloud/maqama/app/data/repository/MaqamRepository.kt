package run.cloud.maqama.app.data.repository

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.room.withTransaction
import com.google.gson.Gson
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.Flow
import retrofit2.HttpException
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
import java.util.UUID

sealed class SubmitOutcome {
    data class Received(val serverId: Int, val status: String, val idempotencyKey: String) : SubmitOutcome()
    data class QueuedOffline(val idempotencyKey: String) : SubmitOutcome()
    data class NeedsCorrection(val messageAr: String, val messageEn: String, val code: Int) : SubmitOutcome()
    data object DuplicatePrevented : SubmitOutcome()
    data class Failed(val messageAr: String, val messageEn: String) : SubmitOutcome()
}

/**
 * Classifies an HTTP status code from the submission API into retry vs terminal correction.
 */
enum class RetryDisposition {
    RECEIVED,
    RETRY_WITH_BACKOFF,
    NEEDS_CORRECTION
}

fun classifyHttpCode(httpCode: Int): RetryDisposition = when {
    httpCode in 200..299 -> RetryDisposition.RECEIVED
    httpCode == 408 || httpCode == 429 || httpCode in 500..599 -> RetryDisposition.RETRY_WITH_BACKOFF
    else -> RetryDisposition.NEEDS_CORRECTION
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
                    titleAr = "مرحباً بك في مَقَام V5.1",
                    titleEn = "Welcome to MAQAM V5.1",
                    bodyAr = "هذا التطبيق يعرض نموذجاً عقارياً سينمائياً تصورياً متزامناً مع الخادم الحي maqama.cloud.run.",
                    bodyEn = "Conceptual cinematic real estate showcase synced live with maqama.cloud.run.",
                    createdAtMs = System.currentTimeMillis()
                )
            )
        }
    }

    /**
     * Full-snapshot atomic catalog reconciliation inside a single Room transaction.
     * If any network call fails, nothing is written (no partial inconsistent state).
     * When all four snapshots succeed, stale removed rows are pruned only if the server
     * snapshot for that collection is non-empty (prevents wiping cache on accidental empty payload).
     */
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

            val projectEntities = projectsDto.map {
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
            }

            val unitEntities = unitsDto.map {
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
            }

            val amenityEntities = amenitiesDto.map {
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
            }

            val materialEntities = materialsDto.map {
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
            }

            db.withTransaction {
                if (projectEntities.isNotEmpty()) {
                    dao.upsertProjects(projectEntities)
                    dao.deleteProjectsNotIn(projectEntities.map { it.slug })
                }
                if (unitEntities.isNotEmpty()) {
                    dao.upsertUnits(unitEntities)
                    dao.deleteUnitsNotIn(unitEntities.map { it.code })
                }
                if (amenityEntities.isNotEmpty()) {
                    dao.upsertAmenities(amenityEntities)
                    dao.deleteAmenitiesNotIn(amenityEntities.map { it.slug })
                }
                if (materialEntities.isNotEmpty()) {
                    dao.upsertMaterials(materialEntities)
                    dao.deleteMaterialsNotIn(materialEntities.map { it.slug })
                }
            }

            prefs.setLastSyncMs(System.currentTimeMillis())
        }
    }

    private val inFlightKeys = java.util.Collections.synchronizedSet(mutableSetOf<String>())

    /**
     * Outbox-first inquiry submission:
     * 1. Generates or reuses a stable logical Idempotency-Key (UUID) and persists to Room FIRST.
     * 2. Attempts network send with Idempotency-Key header when online.
     * 3. Never permanently locks out user after a failed/rejected request (caller can edit & submit a new attempt).
     */
    suspend fun submitInquiry(dto: InquiryRequestDto, existingKey: String? = null): SubmitOutcome {
        val key = existingKey?.takeIf { it.length in 8..128 } ?: "inq-${UUID.randomUUID()}"
        if (!inFlightKeys.add(key)) {
            return SubmitOutcome.DuplicatePrevented
        }

        val now = System.currentTimeMillis()
        val localId = dao.insertPendingRequest(
            PendingRequestEntity(
                idempotencyKey = key,
                kind = "inquiry",
                payloadJson = gson.toJson(dto),
                summaryAr = "استفسار محفوظ محلياً: ${dto.unitCode.ifBlank { "عام" }}",
                summaryEn = "Saved locally — inquiry: ${dto.unitCode.ifBlank { "General" }}",
                createdAtMs = now,
                status = "saved_local",
                attempts = 0,
                updatedAtMs = now
            )
        )

        if (!isOnline()) {
            PendingSyncWorker.enqueue(context)
            inFlightKeys.remove(key)
            return SubmitOutcome.QueuedOffline(key)
        }

        return try {
            if (localId > 0) dao.updateOutboxState(localId, "sending", 1, "", System.currentTimeMillis())
            val res = api.submitInquiry(dto, key)
            if (localId > 0) {
                dao.markOutboxReceived(
                    id = localId,
                    status = "received",
                    serverId = res.id,
                    summaryAr = "تم استلام الاستفسار #${res.id}: ${dto.unitCode.ifBlank { "عام" }}",
                    summaryEn = "Inquiry received #${res.id}: ${dto.unitCode.ifBlank { "General" }}",
                    nowMs = System.currentTimeMillis()
                )
            }
            dao.insertNotification(
                NotificationEntity(
                    titleAr = "تم استلام استفسارك",
                    titleEn = "Inquiry received",
                    bodyAr = "استلم الخادم استفسارك برقم #${res.id} (قيد المراجعة).",
                    bodyEn = "Server received your inquiry (#${res.id}, pending review).",
                    createdAtMs = System.currentTimeMillis()
                )
            )
            SubmitOutcome.Received(res.id, res.status, key)
        } catch (e: HttpException) {
            when (classifyHttpCode(e.code())) {
                RetryDisposition.NEEDS_CORRECTION -> {
                    if (localId > 0) {
                        dao.updateOutboxState(localId, "needs_correction", 1, "HTTP ${e.code()}", System.currentTimeMillis())
                    }
                    SubmitOutcome.NeedsCorrection(
                        messageAr = "رفض الخادم البيانات (HTTP ${e.code()}). يمكنك تعديل الحقول وإعادة الإرسال.",
                        messageEn = "Server rejected the fields (HTTP ${e.code()}). Please edit and resubmit.",
                        code = e.code()
                    )
                }
                else -> {
                    if (localId > 0) {
                        dao.updateOutboxState(localId, "saved_local", 1, "HTTP ${e.code()}", System.currentTimeMillis())
                    }
                    PendingSyncWorker.enqueue(context)
                    SubmitOutcome.QueuedOffline(key)
                }
            }
        } catch (_: Exception) {
            if (localId > 0) {
                dao.updateOutboxState(localId, "saved_local", 1, "Network timeout", System.currentTimeMillis())
            }
            PendingSyncWorker.enqueue(context)
            SubmitOutcome.QueuedOffline(key)
        } finally {
            inFlightKeys.remove(key)
        }
    }

    /**
     * Outbox-first tour request submission. Clearly labels server receipt as pending review
     * (never claims appointment confirmation until approved).
     */
    suspend fun submitTour(dto: TourRequestDto, existingKey: String? = null): SubmitOutcome {
        val key = existingKey?.takeIf { it.length in 8..128 } ?: "tour-${UUID.randomUUID()}"
        if (!inFlightKeys.add(key)) {
            return SubmitOutcome.DuplicatePrevented
        }

        val now = System.currentTimeMillis()
        val localId = dao.insertPendingRequest(
            PendingRequestEntity(
                idempotencyKey = key,
                kind = "tour",
                payloadJson = gson.toJson(dto),
                summaryAr = "طلب جولة محفوظ محلياً: ${dto.preferredDate}",
                summaryEn = "Saved locally — tour: ${dto.preferredDate}",
                createdAtMs = now,
                status = "saved_local",
                attempts = 0,
                updatedAtMs = now
            )
        )

        if (!isOnline()) {
            PendingSyncWorker.enqueue(context)
            inFlightKeys.remove(key)
            return SubmitOutcome.QueuedOffline(key)
        }

        return try {
            if (localId > 0) dao.updateOutboxState(localId, "sending", 1, "", System.currentTimeMillis())
            val res = api.submitTour(dto, key)
            if (localId > 0) {
                dao.markOutboxReceived(
                    id = localId,
                    status = "received",
                    serverId = res.id,
                    summaryAr = "تم استلام طلب الجولة #${res.id} (قيد المراجعة): ${dto.preferredDate}",
                    summaryEn = "Tour request received #${res.id} (pending review): ${dto.preferredDate}",
                    nowMs = System.currentTimeMillis()
                )
            }
            dao.insertNotification(
                NotificationEntity(
                    titleAr = "تم استلام طلب الجولة (قيد المراجعة)",
                    titleEn = "Tour request received (pending review)",
                    bodyAr = "سُجّل طلبك (${dto.preferredDate} · ${dto.preferredTime}) برقم #${res.id} وسنتواصل لتأكيد الموعد.",
                    bodyEn = "Request (${dto.preferredDate} · ${dto.preferredTime}) received (#${res.id}). Awaiting confirmation.",
                    createdAtMs = System.currentTimeMillis()
                )
            )
            SubmitOutcome.Received(res.id, res.status, key)
        } catch (e: HttpException) {
            when (classifyHttpCode(e.code())) {
                RetryDisposition.NEEDS_CORRECTION -> {
                    if (localId > 0) {
                        dao.updateOutboxState(localId, "needs_correction", 1, "HTTP ${e.code()}", System.currentTimeMillis())
                    }
                    SubmitOutcome.NeedsCorrection(
                        messageAr = "رفض الخادم بيانات الموعد أو الوحدة (HTTP ${e.code()}). عدّل الحقول وأعد الإرسال.",
                        messageEn = "Server rejected date/time or unit reference (HTTP ${e.code()}). Please edit and retry.",
                        code = e.code()
                    )
                }
                else -> {
                    if (localId > 0) {
                        dao.updateOutboxState(localId, "saved_local", 1, "HTTP ${e.code()}", System.currentTimeMillis())
                    }
                    PendingSyncWorker.enqueue(context)
                    SubmitOutcome.QueuedOffline(key)
                }
            }
        } catch (_: Exception) {
            if (localId > 0) {
                dao.updateOutboxState(localId, "saved_local", 1, "Network timeout", System.currentTimeMillis())
            }
            PendingSyncWorker.enqueue(context)
            SubmitOutcome.QueuedOffline(key)
        } finally {
            inFlightKeys.remove(key)
        }
    }

    suspend fun fetchReleaseManifest(): Result<ReleaseManifestDto> = runCatching {
        api.getReleaseManifest()
    }

    suspend fun markAllNotificationsRead() {
        dao.markAllNotificationsRead()
    }
}

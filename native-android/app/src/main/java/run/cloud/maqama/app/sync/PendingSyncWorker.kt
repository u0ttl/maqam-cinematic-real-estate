package run.cloud.maqama.app.sync

import android.content.Context
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.google.gson.Gson
import retrofit2.HttpException
import run.cloud.maqama.app.data.local.MaqamDatabase
import run.cloud.maqama.app.data.local.NotificationEntity
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.NetworkClient
import run.cloud.maqama.app.data.remote.TourRequestDto
import run.cloud.maqama.app.data.repository.RetryDisposition
import run.cloud.maqama.app.data.repository.classifyHttpCode
import java.util.concurrent.TimeUnit

class PendingSyncWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val dao = MaqamDatabase.getInstance(applicationContext).dao()
        val gson = Gson()
        val pending = dao.getPendingRequests()
        if (pending.isEmpty()) return Result.success()

        var anyRetry = false
        for (req in pending) {
            val nextAttempts = req.attempts + 1
            if (nextAttempts > MAX_ATTEMPTS) {
                dao.updateOutboxState(req.localId, "needs_correction", req.attempts, "Max retries exceeded", System.currentTimeMillis())
                continue
            }
            try {
                dao.updateOutboxState(req.localId, "sending", nextAttempts, "", System.currentTimeMillis())
                if (req.kind == "inquiry") {
                    val dto = gson.fromJson(req.payloadJson, InquiryRequestDto::class.java)
                    val res = NetworkClient.api.submitInquiry(dto, req.idempotencyKey)
                    dao.markOutboxReceived(
                        id = req.localId,
                        status = "received",
                        serverId = res.id,
                        summaryAr = "تم استلام الاستفسار المحفوظ #${res.id}",
                        summaryEn = "Queued inquiry received #${res.id}",
                        nowMs = System.currentTimeMillis()
                    )
                    dao.insertNotification(
                        NotificationEntity(
                            titleAr = "تم إرسال الاستفسار المحفوظ",
                            titleEn = "Queued inquiry received",
                            bodyAr = "استلم الخادم طلبك برقم #${res.id} (قيد المراجعة).",
                            bodyEn = "Server received your inquiry (#${res.id}, pending review).",
                            createdAtMs = System.currentTimeMillis()
                        )
                    )
                } else if (req.kind == "tour") {
                    val dto = gson.fromJson(req.payloadJson, TourRequestDto::class.java)
                    val res = NetworkClient.api.submitTour(dto, req.idempotencyKey)
                    dao.markOutboxReceived(
                        id = req.localId,
                        status = "received",
                        serverId = res.id,
                        summaryAr = "تم استلام طلب الجولة المحفوظ #${res.id} (قيد المراجعة)",
                        summaryEn = "Queued tour received #${res.id} (pending review)",
                        nowMs = System.currentTimeMillis()
                    )
                    dao.insertNotification(
                        NotificationEntity(
                            titleAr = "تم إرسال طلب الجولة المحفوظ",
                            titleEn = "Queued tour request received",
                            bodyAr = "استلم الخادم طلب جولتك برقم #${res.id} وهو قيد المراجعة.",
                            bodyEn = "Server received your tour request (#${res.id}, pending review).",
                            createdAtMs = System.currentTimeMillis()
                        )
                    )
                }
            } catch (e: HttpException) {
                when (classifyHttpCode(e.code())) {
                    RetryDisposition.NEEDS_CORRECTION -> {
                        dao.updateOutboxState(req.localId, "needs_correction", nextAttempts, "HTTP ${e.code()}", System.currentTimeMillis())
                        dao.insertNotification(
                            NotificationEntity(
                                titleAr = "طلب محفوظ يحتاج تصحيحاً",
                                titleEn = "Queued request needs correction",
                                bodyAr = "رفض الخادم البيانات (HTTP ${e.code()}). يمكنك تعديل الطلب وإرساله مجدداً.",
                                bodyEn = "Server rejected payload (HTTP ${e.code()}). Please edit and resubmit.",
                                createdAtMs = System.currentTimeMillis()
                            )
                        )
                    }
                    else -> {
                        dao.updateOutboxState(req.localId, "saved_local", nextAttempts, "HTTP ${e.code()}", System.currentTimeMillis())
                        anyRetry = true
                    }
                }
            } catch (e: Exception) {
                dao.updateOutboxState(req.localId, "saved_local", nextAttempts, e.javaClass.simpleName, System.currentTimeMillis())
                anyRetry = true
            }
        }
        return if (anyRetry) Result.retry() else Result.success()
    }

    companion object {
        private const val UNIQUE_NAME = "maqam_pending_sync"
        const val MAX_ATTEMPTS = 6

        fun enqueue(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()
            val work = OneTimeWorkRequestBuilder<PendingSyncWorker>()
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build()
            WorkManager.getInstance(context)
                .enqueueUniqueWork(UNIQUE_NAME, ExistingWorkPolicy.KEEP, work)
        }
    }
}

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
import run.cloud.maqama.app.data.local.MaqamDatabase
import run.cloud.maqama.app.data.local.NotificationEntity
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.NetworkClient
import run.cloud.maqama.app.data.remote.TourRequestDto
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
            try {
                if (req.kind == "inquiry") {
                    val dto = gson.fromJson(req.payloadJson, InquiryRequestDto::class.java)
                    val res = NetworkClient.api.submitInquiry(dto)
                    dao.updatePendingStatus(req.localId, "synced")
                    dao.insertNotification(
                        NotificationEntity(
                            titleAr = "تم إرسال الاستفسار المحفوظ",
                            titleEn = "Queued inquiry confirmed",
                            bodyAr = "تم تأكيد وصول طلبك من الخادم (#${res.id}).",
                            bodyEn = "Server confirmed receipt of your inquiry (#${res.id}).",
                            createdAtMs = System.currentTimeMillis()
                        )
                    )
                } else if (req.kind == "tour") {
                    val dto = gson.fromJson(req.payloadJson, TourRequestDto::class.java)
                    val res = NetworkClient.api.submitTour(dto)
                    dao.updatePendingStatus(req.localId, "synced")
                    dao.insertNotification(
                        NotificationEntity(
                            titleAr = "تم تأكيد حجز الجولة المحفوظ",
                            titleEn = "Queued tour booking confirmed",
                            bodyAr = "تم تأكيد طلب جولتك من الخادم (#${res.id}).",
                            bodyEn = "Server confirmed receipt of your tour request (#${res.id}).",
                            createdAtMs = System.currentTimeMillis()
                        )
                    )
                }
            } catch (e: retrofit2.HttpException) {
                if (e.code() in 400..499 && e.code() != 408 && e.code() != 429) {
                    dao.updatePendingStatus(req.localId, "failed")
                    dao.insertNotification(
                        NotificationEntity(
                            titleAr = "تعذر إرسال طلب محفوظ",
                            titleEn = "Queued request rejected",
                            bodyAr = "رفض الخادم البيانات (HTTP ${e.code()}). يرجى مراجعة الطلب وإعادة المحاولة.",
                            bodyEn = "Server rejected payload (HTTP ${e.code()}). Please review and resubmit.",
                            createdAtMs = System.currentTimeMillis()
                        )
                    )
                } else {
                    anyRetry = true
                }
            } catch (_: Exception) {
                anyRetry = true
            }
        }
        return if (anyRetry) Result.retry() else Result.success()
    }

    companion object {
        private const val UNIQUE_NAME = "maqam_pending_sync"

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

package run.cloud.maqama.app

import android.app.Application
import coil.ImageLoader
import coil.ImageLoaderFactory
import coil.disk.DiskCache
import coil.memory.MemoryCache
import run.cloud.maqama.app.data.local.MaqamDatabase
import run.cloud.maqama.app.data.local.UserPreferences
import run.cloud.maqama.app.data.repository.MaqamRepository
import run.cloud.maqama.app.sync.PendingSyncWorker

class MaqamApplication : Application(), ImageLoaderFactory {
    lateinit var repository: MaqamRepository
        private set

    override fun onCreate() {
        super.onCreate()
        val db = MaqamDatabase.getInstance(this)
        val prefs = UserPreferences(this)
        repository = MaqamRepository(this, db, prefs)
        PendingSyncWorker.enqueue(this)
    }

    override fun newImageLoader(): ImageLoader {
        return ImageLoader.Builder(this)
            .memoryCache {
                MemoryCache.Builder(this)
                    .maxSizePercent(0.22)
                    .build()
            }
            .diskCache {
                DiskCache.Builder()
                    .directory(cacheDir.resolve("maqam_images"))
                    .maxSizeBytes(80L * 1024 * 1024)
                    .build()
            }
            .crossfade(true)
            .build()
    }
}

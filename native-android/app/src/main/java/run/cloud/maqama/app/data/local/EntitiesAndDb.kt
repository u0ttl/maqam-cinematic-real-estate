package run.cloud.maqama.app.data.local

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "projects")
data class ProjectEntity(
    @PrimaryKey val slug: String,
    val id: Int,
    val nameAr: String,
    val nameEn: String,
    val taglineAr: String,
    val taglineEn: String,
    val descriptionAr: String,
    val descriptionEn: String,
    val locationAr: String,
    val locationEn: String,
    val architectureStyleAr: String,
    val architectureStyleEn: String,
    val totalUnits: Int,
    val floorsLabelAr: String,
    val floorsLabelEn: String,
    val completionYear: String,
    val startingPrice: Long,
    val heroImage: String,
    val galleryJson: String,
    val highlightsJson: String,
    val masterplanX: Double,
    val masterplanY: Double,
    val sortOrder: Int
)

@Entity(tableName = "units")
data class UnitEntity(
    @PrimaryKey val code: String,
    val id: Int,
    val projectId: Int,
    val projectSlug: String,
    val projectNameAr: String,
    val projectNameEn: String,
    val titleAr: String,
    val titleEn: String,
    val type: String,
    val status: String,
    val price: Long,
    val areaSqm: Int,
    val terraceSqm: Int,
    val bedrooms: Int,
    val bathrooms: Int,
    val floor: Int,
    val orientationAr: String,
    val orientationEn: String,
    val viewAr: String,
    val viewEn: String,
    val summaryAr: String,
    val summaryEn: String,
    val heroImage: String,
    val galleryJson: String,
    val featuresJson: String,
    val modelZone: String
)

@Entity(tableName = "amenities")
data class AmenityEntity(
    @PrimaryKey val slug: String,
    val id: Int,
    val categoryAr: String,
    val categoryEn: String,
    val titleAr: String,
    val titleEn: String,
    val descriptionAr: String,
    val descriptionEn: String,
    val hoursAr: String,
    val hoursEn: String,
    val image: String,
    val sortOrder: Int
)

@Entity(tableName = "materials")
data class MaterialEntity(
    @PrimaryKey val slug: String,
    val id: Int,
    val nameAr: String,
    val nameEn: String,
    val originAr: String,
    val originEn: String,
    val finishAr: String,
    val finishEn: String,
    val applicationAr: String,
    val applicationEn: String,
    val swatchHex: String,
    val image: String,
    val sortOrder: Int
)

@Entity(tableName = "pending_requests")
data class PendingRequestEntity(
    @PrimaryKey(autoGenerate = true) val localId: Long = 0,
    val idempotencyKey: String,
    val kind: String, // "inquiry" | "tour"
    val payloadJson: String,
    val summaryAr: String,
    val summaryEn: String,
    val createdAtMs: Long,
    /**
     * Explicit outbox lifecycle states:
     * "saved_local" | "sending" | "received" | "needs_correction" | "confirmed"
     * (Legacy v1 rows "pending"/"synced"/"failed" are migrated cleanly in MIGRATION_1_2.)
     */
    val status: String = "saved_local",
    val serverId: Int? = null,
    val attempts: Int = 0,
    val lastError: String = "",
    val updatedAtMs: Long = createdAtMs
)

@Entity(tableName = "notifications")
data class NotificationEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val titleAr: String,
    val titleEn: String,
    val bodyAr: String,
    val bodyEn: String,
    val createdAtMs: Long,
    val read: Boolean = false
)

@Dao
interface MaqamDao {
    @Query("SELECT * FROM projects ORDER BY sortOrder ASC")
    fun observeProjects(): Flow<List<ProjectEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProjects(items: List<ProjectEntity>)

    @Query("DELETE FROM projects WHERE slug NOT IN (:keepSlugs)")
    suspend fun deleteProjectsNotIn(keepSlugs: List<String>)

    @Query("SELECT * FROM units ORDER BY price ASC")
    fun observeUnits(): Flow<List<UnitEntity>>

    @Query("SELECT * FROM units WHERE code = :code LIMIT 1")
    fun observeUnit(code: String): Flow<UnitEntity?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertUnits(items: List<UnitEntity>)

    @Query("DELETE FROM units WHERE code NOT IN (:keepCodes)")
    suspend fun deleteUnitsNotIn(keepCodes: List<String>)

    @Query("SELECT * FROM amenities ORDER BY sortOrder ASC")
    fun observeAmenities(): Flow<List<AmenityEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAmenities(items: List<AmenityEntity>)

    @Query("DELETE FROM amenities WHERE slug NOT IN (:keepSlugs)")
    suspend fun deleteAmenitiesNotIn(keepSlugs: List<String>)

    @Query("SELECT * FROM materials ORDER BY sortOrder ASC")
    fun observeMaterials(): Flow<List<MaterialEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertMaterials(items: List<MaterialEntity>)

    @Query("DELETE FROM materials WHERE slug NOT IN (:keepSlugs)")
    suspend fun deleteMaterialsNotIn(keepSlugs: List<String>)

    @Query("SELECT * FROM pending_requests WHERE status IN ('pending', 'saved_local', 'sending') ORDER BY createdAtMs ASC")
    suspend fun getPendingRequests(): List<PendingRequestEntity>

    @Query("SELECT * FROM pending_requests ORDER BY createdAtMs DESC")
    fun observeAllPendingRequests(): Flow<List<PendingRequestEntity>>

    @Query("SELECT COUNT(*) FROM pending_requests WHERE idempotencyKey = :key")
    suspend fun countByIdempotencyKey(key: String): Int

    @Insert(onConflict = OnConflictStrategy.IGNORE)
    suspend fun insertPendingRequest(item: PendingRequestEntity): Long

    @Query("UPDATE pending_requests SET status = :status, updatedAtMs = :nowMs, lastError = :lastError, attempts = :attempts WHERE localId = :id")
    suspend fun updateOutboxState(id: Long, status: String, attempts: Int, lastError: String, nowMs: Long)

    @Query("UPDATE pending_requests SET status = :status, serverId = :serverId, summaryAr = :summaryAr, summaryEn = :summaryEn, lastError = '', updatedAtMs = :nowMs WHERE localId = :id")
    suspend fun markOutboxReceived(id: Long, status: String, serverId: Int, summaryAr: String, summaryEn: String, nowMs: Long)

    @Query("SELECT * FROM notifications ORDER BY createdAtMs DESC")
    fun observeNotifications(): Flow<List<NotificationEntity>>

    @Insert
    suspend fun insertNotification(item: NotificationEntity)

    @Query("UPDATE notifications SET read = 1")
    suspend fun markAllNotificationsRead()

    @Query("SELECT COUNT(*) FROM notifications WHERE read = 0")
    fun observeUnreadCount(): Flow<Int>
}

@Database(
    entities = [
        ProjectEntity::class,
        UnitEntity::class,
        AmenityEntity::class,
        MaterialEntity::class,
        PendingRequestEntity::class,
        NotificationEntity::class
    ],
    version = 2,
    exportSchema = true
)
abstract class MaqamDatabase : RoomDatabase() {
    abstract fun dao(): MaqamDao

    companion object {
        @Volatile
        private var INSTANCE: MaqamDatabase? = null

        val MIGRATION_1_2 = object : androidx.room.migration.Migration(1, 2) {
            override fun migrate(db: androidx.sqlite.db.SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE pending_requests ADD COLUMN serverId INTEGER")
                db.execSQL("ALTER TABLE pending_requests ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0")
                db.execSQL("ALTER TABLE pending_requests ADD COLUMN lastError TEXT NOT NULL DEFAULT ''")
                db.execSQL("ALTER TABLE pending_requests ADD COLUMN updatedAtMs INTEGER NOT NULL DEFAULT 0")
                db.execSQL("UPDATE pending_requests SET updatedAtMs = createdAtMs")
                db.execSQL("UPDATE pending_requests SET status = 'saved_local' WHERE status = 'pending'")
                db.execSQL("UPDATE pending_requests SET status = 'received' WHERE status = 'synced'")
                db.execSQL("UPDATE pending_requests SET status = 'needs_correction' WHERE status = 'failed'")
            }
        }

        fun getInstance(context: Context): MaqamDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    MaqamDatabase::class.java,
                    "maqam_native.db"
                )
                    .addMigrations(MIGRATION_1_2)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}


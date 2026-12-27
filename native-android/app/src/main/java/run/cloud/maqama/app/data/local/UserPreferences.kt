package run.cloud.maqama.app.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "maqam_prefs")

data class AppPrefsState(
    val language: String = "ar",
    val onboardingCompleted: Boolean = false,
    val favorites: Set<String> = emptySet(),
    val compareList: Set<String> = emptySet(),
    val reduceMotion: Boolean = false,
    val lastSyncMs: Long = 0L,
    val dismissedUpdateCode: Int = 0
)

class UserPreferences(private val context: Context) {
    private object Keys {
        val LANG = stringPreferencesKey("language")
        val ONBOARDING = booleanPreferencesKey("onboarding_completed")
        val FAVORITES = stringSetPreferencesKey("favorites")
        val COMPARE = stringSetPreferencesKey("compare_list")
        val REDUCE_MOTION = booleanPreferencesKey("reduce_motion")
        val LAST_SYNC = longPreferencesKey("last_sync_ms")
        val DISMISSED_UPDATE = intPreferencesKey("dismissed_update_code")
    }

    val state: Flow<AppPrefsState> = context.dataStore.data.map { p ->
        AppPrefsState(
            language = p[Keys.LANG] ?: "ar",
            onboardingCompleted = p[Keys.ONBOARDING] ?: false,
            favorites = p[Keys.FAVORITES] ?: emptySet(),
            compareList = p[Keys.COMPARE] ?: emptySet(),
            reduceMotion = p[Keys.REDUCE_MOTION] ?: false,
            lastSyncMs = p[Keys.LAST_SYNC] ?: 0L,
            dismissedUpdateCode = p[Keys.DISMISSED_UPDATE] ?: 0
        )
    }

    suspend fun setLanguage(lang: String) {
        context.dataStore.edit { it[Keys.LANG] = if (lang == "en") "en" else "ar" }
    }

    suspend fun setOnboardingCompleted(done: Boolean = true) {
        context.dataStore.edit { it[Keys.ONBOARDING] = done }
    }

    suspend fun toggleFavorite(code: String): Boolean {
        var added = false
        context.dataStore.edit { p ->
            val current = (p[Keys.FAVORITES] ?: emptySet()).toMutableSet()
            if (current.contains(code)) {
                current.remove(code)
                added = false
            } else if (current.size < 50) {
                current.add(code)
                added = true
            }
            p[Keys.FAVORITES] = current
        }
        return added
    }

    suspend fun toggleCompare(code: String): String {
        var result = "added"
        context.dataStore.edit { p ->
            val current = (p[Keys.COMPARE] ?: emptySet()).toMutableSet()
            when {
                current.contains(code) -> {
                    current.remove(code)
                    result = "removed"
                }
                current.size >= 3 -> {
                    result = "limit"
                }
                else -> {
                    current.add(code)
                    result = "added"
                }
            }
            p[Keys.COMPARE] = current
        }
        return result
    }

    suspend fun clearCompare() {
        context.dataStore.edit { it[Keys.COMPARE] = emptySet() }
    }

    suspend fun setReduceMotion(enabled: Boolean) {
        context.dataStore.edit { it[Keys.REDUCE_MOTION] = enabled }
    }

    suspend fun setLastSyncMs(ms: Long) {
        context.dataStore.edit { it[Keys.LAST_SYNC] = ms }
    }

    suspend fun dismissUpdate(code: Int) {
        context.dataStore.edit { it[Keys.DISMISSED_UPDATE] = code }
    }
}

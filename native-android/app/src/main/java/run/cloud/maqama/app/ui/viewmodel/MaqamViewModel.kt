package run.cloud.maqama.app.ui.viewmodel

import android.app.Application
import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import run.cloud.maqama.app.BuildConfig
import run.cloud.maqama.app.MaqamApplication
import run.cloud.maqama.app.data.local.AmenityEntity
import run.cloud.maqama.app.data.local.AppPrefsState
import run.cloud.maqama.app.data.local.MaterialEntity
import run.cloud.maqama.app.data.local.NotificationEntity
import run.cloud.maqama.app.data.local.PendingRequestEntity
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.ReleaseManifestDto
import run.cloud.maqama.app.data.remote.TourRequestDto
import run.cloud.maqama.app.data.repository.SubmitOutcome

data class UnitFilterState(
    val query: String = "",
    val projectSlug: String = "all",
    val type: String = "all",
    val status: String = "all",
    val minBedrooms: Int = 0,
    val sortBy: String = "price_asc"
)

class MaqamViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = (application as MaqamApplication).repository

    val projects: StateFlow<List<ProjectEntity>> =
        repo.projects.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val units: StateFlow<List<UnitEntity>> =
        repo.units.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val amenities: StateFlow<List<AmenityEntity>> =
        repo.amenities.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val materials: StateFlow<List<MaterialEntity>> =
        repo.materials.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val notifications: StateFlow<List<NotificationEntity>> =
        repo.notifications.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val unreadCount: StateFlow<Int> =
        repo.unreadNotifications.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val pendingRequests: StateFlow<List<PendingRequestEntity>> =
        repo.pendingRequests.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val prefs: StateFlow<AppPrefsState> =
        repo.prefsState.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), AppPrefsState())

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing.asStateFlow()

    private val _isOnline = MutableStateFlow(repo.isOnline())
    val isOnline: StateFlow<Boolean> = _isOnline.asStateFlow()

    private val _errorBanner = MutableStateFlow<String?>(null)
    val errorBanner: StateFlow<String?> = _errorBanner.asStateFlow()

    private val _snackbar = MutableStateFlow<String?>(null)
    val snackbar: StateFlow<String?> = _snackbar.asStateFlow()

    private val _filter = MutableStateFlow(UnitFilterState())
    val filter: StateFlow<UnitFilterState> = _filter.asStateFlow()

    private val _availableUpdate = MutableStateFlow<ReleaseManifestDto?>(null)
    val availableUpdate: StateFlow<ReleaseManifestDto?> = _availableUpdate.asStateFlow()

    private val _latestRelease = MutableStateFlow<ReleaseManifestDto?>(null)
    val latestRelease: StateFlow<ReleaseManifestDto?> = _latestRelease.asStateFlow()

    private val cm = application.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            _isOnline.value = true
            refreshAll()
        }

        override fun onLost(network: Network) {
            _isOnline.value = repo.isOnline()
        }
    }

    init {
        cm?.let {
            val req = NetworkRequest.Builder()
                .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                .build()
            runCatching { it.registerNetworkCallback(req, networkCallback) }
        }
        viewModelScope.launch {
            val existingNotifs = repo.notifications.first()
            repo.seedWelcomeNotificationIfEmpty(existingNotifs.size)
        }
        refreshAll()
        checkForUpdates(manual = false)
    }

    override fun onCleared() {
        runCatching { cm?.unregisterNetworkCallback(networkCallback) }
        super.onCleared()
    }

    fun refreshAll() {
        viewModelScope.launch {
            _isRefreshing.value = true
            _errorBanner.value = null
            val result = repo.refreshCatalog()
            if (result.isFailure && units.value.isEmpty()) {
                val ar = prefs.value.language == "ar"
                _errorBanner.value = if (ar) {
                    "تعذر تحميل البيانات من الخادم. تحقق من اتصال الإنترنت واسحب للتحديث."
                } else {
                    "Could not reach server. Check your connection and pull to refresh."
                }
            }
            _isRefreshing.value = false
        }
    }

    fun checkForUpdates(manual: Boolean = false) {
        viewModelScope.launch {
            val res = repo.fetchReleaseManifest()
            val ar = prefs.value.language == "ar"
            res.onSuccess { manifest ->
                _latestRelease.value = manifest
                val dismissed = prefs.value.dismissedUpdateCode
                if (manifest.versionCode > BuildConfig.VERSION_CODE && (manual || manifest.versionCode > dismissed)) {
                    _availableUpdate.value = manifest
                } else if (manual) {
                    showMessage(if (ar) "أنت تستخدم أحدث إصدار (${BuildConfig.VERSION_NAME})" else "You are on the latest version (${BuildConfig.VERSION_NAME})")
                }
            }.onFailure {
                if (manual) {
                    showMessage(if (ar) "تعذر التحقق من التحديثات حالياً" else "Could not check for updates right now")
                }
            }
        }
    }

    fun dismissUpdateDialog() {
        val code = _availableUpdate.value?.versionCode ?: return
        viewModelScope.launch { repo.prefs.dismissUpdate(code) }
        _availableUpdate.value = null
    }

    fun toggleLanguage() {
        viewModelScope.launch {
            val next = if (prefs.value.language == "ar") "en" else "ar"
            repo.prefs.setLanguage(next)
        }
    }

    fun setLanguage(lang: String) {
        viewModelScope.launch { repo.prefs.setLanguage(lang) }
    }

    fun completeOnboarding() {
        viewModelScope.launch { repo.prefs.setOnboardingCompleted(true) }
    }

    fun setReduceMotion(enabled: Boolean) {
        viewModelScope.launch { repo.prefs.setReduceMotion(enabled) }
    }

    fun toggleFavorite(code: String) {
        viewModelScope.launch {
            val added = repo.prefs.toggleFavorite(code)
            val ar = prefs.value.language == "ar"
            showMessage(
                if (added) {
                    if (ar) "أُضيفت الوحدة $code إلى المفضلة" else "$code saved to favorites"
                } else {
                    if (ar) "أُزيلت الوحدة $code من المفضلة" else "$code removed from favorites"
                }
            )
        }
    }

    fun toggleCompare(code: String) {
        viewModelScope.launch {
            val res = repo.prefs.toggleCompare(code)
            val ar = prefs.value.language == "ar"
            showMessage(
                when (res) {
                    "added" -> if (ar) "أُضيفت $code للمقارنة" else "$code added to compare"
                    "removed" -> if (ar) "أُزيلت $code من المقارنة" else "$code removed from compare"
                    else -> if (ar) "يمكن مقارنة ٣ وحدات كحد أقصى" else "Up to 3 residences can be compared"
                }
            )
        }
    }

    fun clearCompare() {
        viewModelScope.launch { repo.prefs.clearCompare() }
    }

    fun updateFilter(transform: (UnitFilterState) -> UnitFilterState) {
        _filter.value = transform(_filter.value)
    }

    fun resetFilters() {
        _filter.value = UnitFilterState()
    }

    fun filteredUnits(): List<UnitEntity> {
        val f = _filter.value
        val q = f.query.trim().lowercase()
        val list = units.value.filter { u ->
            (f.projectSlug == "all" || u.projectSlug == f.projectSlug) &&
                (f.type == "all" || u.type == f.type) &&
                (f.status == "all" || u.status == f.status) &&
                (u.bedrooms >= f.minBedrooms) &&
                (q.isEmpty() ||
                    u.code.lowercase().contains(q) ||
                    u.titleAr.lowercase().contains(q) ||
                    u.titleEn.lowercase().contains(q) ||
                    u.projectNameAr.lowercase().contains(q) ||
                    u.projectNameEn.lowercase().contains(q))
        }
        return when (f.sortBy) {
            "price_desc" -> list.sortedByDescending { it.price }
            "area_desc" -> list.sortedByDescending { it.areaSqm }
            "bedrooms_desc" -> list.sortedByDescending { it.bedrooms }
            else -> list.sortedBy { it.price }
        }
    }

    fun submitInquiry(dto: InquiryRequestDto, onResult: (SubmitOutcome) -> Unit) {
        viewModelScope.launch { onResult(repo.submitInquiry(dto)) }
    }

    fun submitTour(dto: TourRequestDto, onResult: (SubmitOutcome) -> Unit) {
        viewModelScope.launch { onResult(repo.submitTour(dto)) }
    }

    fun markNotificationsRead() {
        viewModelScope.launch { repo.markAllNotificationsRead() }
    }

    fun showMessage(msg: String) {
        _snackbar.value = msg
    }

    fun clearSnackbar() {
        _snackbar.value = null
    }
}

package run.cloud.maqama.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Menu
import androidx.compose.material.icons.outlined.ViewInAr
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import run.cloud.maqama.app.ui.components.OfflineBanner
import run.cloud.maqama.app.ui.components.openExternal
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.screens.BookTourScreen
import run.cloud.maqama.app.ui.screens.ExploreScreen
import run.cloud.maqama.app.ui.screens.FavoritesCompareScreen
import run.cloud.maqama.app.ui.screens.HomeScreen
import run.cloud.maqama.app.ui.screens.InvestmentCalculatorScreen
import run.cloud.maqama.app.ui.screens.Masterplan3DScreen
import run.cloud.maqama.app.ui.screens.NotificationsScreen
import run.cloud.maqama.app.ui.screens.OnboardingScreen
import run.cloud.maqama.app.ui.screens.SettingsAndMoreScreen
import run.cloud.maqama.app.ui.screens.UnitDetailScreen
import run.cloud.maqama.app.ui.screens.VideoReelScreen
import run.cloud.maqama.app.ui.screens.VirtualTourScreen
import run.cloud.maqama.app.ui.theme.MaqamColors
import run.cloud.maqama.app.ui.theme.MaqamTheme
import run.cloud.maqama.app.ui.viewmodel.MaqamViewModel

class MainActivity : ComponentActivity() {
    private val vm: MaqamViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(MaqamColors.Obsidian.toArgb()),
            navigationBarStyle = SystemBarStyle.dark(MaqamColors.Obsidian.toArgb())
        )
        val initialRoute = parseDeepLink(intent)

        setContent {
            val prefs by vm.prefs.collectAsState()
            MaqamTheme(language = prefs.language) {
                if (!prefs.onboardingCompleted && initialRoute == null) {
                    OnboardingScreen(
                        lang = prefs.language,
                        onToggleLang = { vm.toggleLanguage() },
                        onFinish = { vm.completeOnboarding() }
                    )
                } else {
                    MaqamRootApp(vm = vm, startRoute = initialRoute ?: "home")
                }
            }
        }
    }

    private fun parseDeepLink(intent: Intent?): String? {
        val uri: Uri = intent?.data ?: return null
        val path = uri.path ?: return null
        return when {
            path.startsWith("/units/") -> "unit/${path.removePrefix("/units/").trim('/')}"
            path.startsWith("/units") -> "explore"
            path.startsWith("/masterplan") -> "masterplan"
            path.startsWith("/book-tour") -> "book_tour"
            path.startsWith("/favorites") -> "favorites"
            path.startsWith("/projects") -> "explore"
            path.startsWith("/download") -> "settings"
            else -> null
        }
    }
}

@Composable
private fun MaqamRootApp(vm: MaqamViewModel, startRoute: String) {
    val navController = rememberNavController()
    val snackbarHostState = remember { SnackbarHostState() }
    val context = LocalContext.current

    val prefs by vm.prefs.collectAsState()
    val projects by vm.projects.collectAsState()
    val units by vm.units.collectAsState()
    val materials by vm.materials.collectAsState()
    val notifications by vm.notifications.collectAsState()
    val unreadCount by vm.unreadCount.collectAsState()
    val pendingRequests by vm.pendingRequests.collectAsState()
    val isRefreshing by vm.isRefreshing.collectAsState()
    val isOnline by vm.isOnline.collectAsState()
    val errorBanner by vm.errorBanner.collectAsState()
    val snackbarMsg by vm.snackbar.collectAsState()
    val filter by vm.filter.collectAsState()
    val availableUpdate by vm.availableUpdate.collectAsState()
    val latestRelease by vm.latestRelease.collectAsState()

    val lang = prefs.language

    LaunchedEffect(snackbarMsg) {
        val m = snackbarMsg ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(m)
        vm.clearSnackbar()
    }

    val navBackStack by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStack?.destination?.route ?: "home"
    val topTabs = setOf("home", "explore", "masterplan", "favorites", "settings")

    Scaffold(
        containerColor = MaqamColors.Obsidian,
        contentWindowInsets = androidx.compose.foundation.layout.WindowInsets(0, 0, 0, 0),
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            if (currentRoute in topTabs) {
                Column(modifier = Modifier.background(MaqamColors.Basalt)) {
                    androidx.compose.material3.HorizontalDivider(color = MaqamColors.LineStrong, thickness = androidx.compose.ui.unit.Dp.Hairline)
                    NavigationBar(
                        containerColor = MaqamColors.Basalt,
                        contentColor = MaqamColors.InkLight,
                        windowInsets = androidx.compose.material3.NavigationBarDefaults.windowInsets
                    ) {
                        val items = listOf(
                            Triple("home", tr(lang, "الرئيسية", "Home"), Icons.Outlined.Home),
                            Triple("explore", tr(lang, "العقارات", "Explore"), Icons.Outlined.Explore),
                            Triple("masterplan", tr(lang, "المجسم", "3D Map"), Icons.Outlined.ViewInAr),
                            Triple("favorites", tr(lang, "المفضلة", "Saved"), Icons.Outlined.FavoriteBorder),
                            Triple("settings", tr(lang, "المزيد", "More"), Icons.Outlined.Menu)
                        )
                        items.forEach { (route, label, icon) ->
                            NavigationBarItem(
                                selected = currentRoute == route,
                                onClick = {
                                    if (currentRoute != route) {
                                        navController.navigate(route) {
                                            popUpTo("home") { saveState = true }
                                            launchSingleTop = true
                                            restoreState = true
                                        }
                                    }
                                },
                                icon = { Icon(icon, contentDescription = label) },
                                label = { Text(label, style = MaterialTheme.typography.labelSmall, maxLines = 1) },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = MaqamColors.Champagne,
                                    selectedTextColor = MaqamColors.Champagne,
                                    indicatorColor = MaqamColors.Bronze.copy(alpha = 0.22f),
                                    unselectedIconColor = MaqamColors.InkMuted,
                                    unselectedTextColor = MaqamColors.InkMuted
                                )
                            )
                        }
                    }
                }
            }
        }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).padding(padding)) {
            OfflineBanner(visible = !isOnline, lang = lang)
            Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                NavHost(
                    navController = navController,
                    startDestination = startRoute,
                    enterTransition = { androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(240)) },
                    exitTransition = { androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(180)) }
                ) {
                    composable("home") {
                        HomeScreen(
                            lang = lang,
                            projects = projects,
                            units = units,
                            materials = materials,
                            isRefreshing = isRefreshing,
                            errorBanner = errorBanner,
                            unreadCount = unreadCount,
                            onRefresh = { vm.refreshAll() },
                            onOpenExplore = { navController.navigate("explore") },
                            onOpenMasterplan = { navController.navigate("masterplan") },
                            onOpenVideoReel = { navController.navigate("video_reel") },
                            onOpenVirtualTour = { navController.navigate("virtual_tour") },
                            onOpenBookTour = { navController.navigate("book_tour") },
                            onOpenUnit = { code -> navController.navigate("unit/$code") },
                            onOpenNotifications = { navController.navigate("notifications") },
                            onToggleLang = { vm.toggleLanguage() }
                        )
                    }
                    composable("explore") {
                        val list = remember(units, filter) { vm.filteredUnits() }
                        ExploreScreen(
                            lang = lang,
                            projects = projects,
                            units = list,
                            filter = filter,
                            favorites = prefs.favorites,
                            compareList = prefs.compareList,
                            isRefreshing = isRefreshing,
                            onRefresh = { vm.refreshAll() },
                            onUpdateFilter = { vm.updateFilter(it) },
                            onResetFilters = { vm.resetFilters() },
                            onToggleFavorite = { vm.toggleFavorite(it) },
                            onToggleCompare = { vm.toggleCompare(it) },
                            onOpenUnit = { code -> navController.navigate("unit/$code") }
                        )
                    }
                    composable("masterplan") {
                        Masterplan3DScreen(
                            lang = lang,
                            projects = projects,
                            units = units,
                            reduceMotion = prefs.reduceMotion,
                            onOpenUnit = { code -> navController.navigate("unit/$code") }
                        )
                    }
                    composable("favorites") {
                        FavoritesCompareScreen(
                            lang = lang,
                            allUnits = units,
                            favorites = prefs.favorites,
                            compareList = prefs.compareList,
                            onToggleFavorite = { vm.toggleFavorite(it) },
                            onToggleCompare = { vm.toggleCompare(it) },
                            onClearCompare = { vm.clearCompare() },
                            onOpenUnit = { code -> navController.navigate("unit/$code") }
                        )
                    }
                    composable("settings") {
                        SettingsAndMoreScreen(
                            lang = lang,
                            prefs = prefs,
                            latestRelease = latestRelease,
                            onToggleLang = { vm.toggleLanguage() },
                            onSetReduceMotion = { vm.setReduceMotion(it) },
                            onCheckUpdates = { vm.checkForUpdates(manual = true) },
                            onOpenCalculator = { navController.navigate("calculator") },
                            onOpenVirtualTour = { navController.navigate("virtual_tour") },
                            onOpenBookTour = { navController.navigate("book_tour") },
                            onSubmitInquiry = { dto, cb -> vm.submitInquiry(dto, cb) }
                        )
                    }
                    composable(
                        route = "unit/{code}",
                        arguments = listOf(navArgument("code") { type = NavType.StringType })
                    ) { backStack ->
                        val code = backStack.arguments?.getString("code") ?: ""
                        val unit = units.find { it.code.equals(code, ignoreCase = true) }
                        val canonicalCode = unit?.code ?: code.uppercase()
                        UnitDetailScreen(
                            lang = lang,
                            unit = unit,
                            isFav = prefs.favorites.contains(canonicalCode),
                            isCmp = prefs.compareList.contains(canonicalCode),
                            onBack = { navController.popBackStack() },
                            onToggleFavorite = { vm.toggleFavorite(it) },
                            onToggleCompare = { vm.toggleCompare(it) },
                            onBookTour = { c -> navController.navigate("book_tour?code=$c") },
                            onSubmitInquiry = { dto, cb -> vm.submitInquiry(dto, cb) }
                        )
                    }
                    composable("virtual_tour") {
                        VirtualTourScreen(
                            lang = lang,
                            onBack = { navController.popBackStack() },
                            onBookTour = { navController.navigate("book_tour") }
                        )
                    }
                    composable("video_reel") {
                        VideoReelScreen(lang = lang, onBack = { navController.popBackStack() })
                    }
                    composable("calculator") {
                        InvestmentCalculatorScreen(lang = lang, onBack = { navController.popBackStack() })
                    }
                    composable("notifications") {
                        NotificationsScreen(
                            lang = lang,
                            notifications = notifications,
                            pendingRequests = pendingRequests,
                            onMarkRead = { vm.markNotificationsRead() },
                            onBack = { navController.popBackStack() }
                        )
                    }
                    composable(
                        route = "book_tour?code={code}",
                        arguments = listOf(navArgument("code") { type = NavType.StringType; defaultValue = "" })
                    ) { backStack ->
                        val pre = backStack.arguments?.getString("code") ?: ""
                        BookTourScreen(
                            lang = lang,
                            preselectedUnit = pre,
                            onBack = { navController.popBackStack() },
                            onSubmit = { dto, cb -> vm.submitTour(dto, cb) }
                        )
                    }
                }
            }
        }
    }

    // User-approved update dialog (never silent install)
    val update = availableUpdate
    if (update != null) {
        AlertDialog(
            onDismissRequest = { vm.dismissUpdateDialog() },
            containerColor = MaqamColors.Basalt,
            titleContentColor = Color(0xFFF3EFE8),
            textContentColor = MaqamColors.InkMuted,
            title = { Text(tr(lang, "تحديث متاح — v${update.versionName}", "Update Available — v${update.versionName}")) },
            text = {
                Column {
                    Text(tr(lang, "الحجم: ${update.fileSizeLabel}", "Size: ${update.fileSizeLabel}"))
                    val notes = if (lang == "ar") update.changelog.ar else update.changelog.en
                    notes.take(4).forEach { Text("• $it") }
                    Text("SHA-256: ${update.sha256.take(14)}…", style = MaterialTheme.typography.labelSmall)
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    if (update.downloadUrl.startsWith("https://")) {
                        openExternal(context, update.downloadUrl)
                    }
                    vm.dismissUpdateDialog()
                }) {
                    Text(tr(lang, "تحميل التحديث", "Download"), color = MaqamColors.Champagne)
                }
            },
            dismissButton = {
                TextButton(onClick = { vm.dismissUpdateDialog() }) {
                    Text(tr(lang, "لاحقاً", "Later"), color = MaqamColors.InkMuted)
                }
            }
        )
    }
}

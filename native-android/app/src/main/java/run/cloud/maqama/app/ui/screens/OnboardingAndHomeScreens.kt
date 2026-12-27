package run.cloud.maqama.app.ui.screens

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Panorama
import androidx.compose.material.icons.outlined.PlayCircle
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.ViewInAr
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import run.cloud.maqama.app.R
import run.cloud.maqama.app.data.local.MaterialEntity
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.ui.components.MaqamBrandMark
import run.cloud.maqama.app.ui.components.SkeletonBlock
import run.cloud.maqama.app.ui.components.StatusPill
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.theme.MaqamColors
import run.cloud.maqama.app.ui.theme.localDrawableForImage

@Composable
fun OnboardingScreen(
    lang: String,
    onToggleLang: () -> Unit,
    onFinish: () -> Unit
) {
    val slides = listOf(
        Triple(
            R.drawable.hero_golden_hour,
            tr(lang, "حيث يسكن الضوء في الحجر", "Where Light Inhabits Stone"),
            tr(lang, "مساكن معمارية معلّقة من الترافرتين والبازلت تطل على البحر المفتوح.", "Cantilevered travertine & basalt cliffside sanctuaries above the sea.")
        ),
        Triple(
            R.drawable.hero_dawn_aerial,
            tr(lang, "مجسم معماري ثلاثي الأبعاد", "Real Filament 3D Masterplan"),
            tr(lang, "استكشف النموذج المعماري المخصص مع إضاءة الفجر والظهيرة والغروب والليل وتفكيك الطوابق.", "Orbit the custom Blender GLB estate with dynamic sun, IBL, and exploded tiers.")
        ),
        Triple(
            R.drawable.hero_twilight_blue,
            tr(lang, "جاهزية دون إنترنت ومزامنة حيّة", "Offline-First & Live Sync"),
            tr(lang, "صور معمارية كاملة الدقة وحفظ محلي فوري مع مزامنة تلقائية عند عودة الشبكة.", "High-resolution architectural media, Room caching, and automatic cloud sync.")
        )
    )
    var step by remember { mutableIntStateOf(0) }
    val (drawableId, title, desc) = slides[step]

    Box(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        Crossfade(targetState = drawableId, animationSpec = tween(650), label = "onboarding_bg") { resId ->
            Image(
                painter = painterResource(resId),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
        // Editorial vignette scrim — preserves architectural luminance in center
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0.0f to MaqamColors.Obsidian.copy(alpha = 0.78f),
                        0.26f to MaqamColors.Obsidian.copy(alpha = 0.14f),
                        0.55f to MaqamColors.Obsidian.copy(alpha = 0.22f),
                        0.78f to MaqamColors.Obsidian.copy(alpha = 0.84f),
                        1.0f to MaqamColors.Obsidian.copy(alpha = 0.98f)
                    )
                )
        )

        // Safe-area top masthead
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 20.dp, vertical = 14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                MaqamBrandMark(30.dp)
                Column {
                    Text("مَقَام", style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                    Text("MAQAM", style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    color = MaqamColors.Obsidian.copy(alpha = 0.45f),
                    border = BorderStroke(1.dp, MaqamColors.LineStrong),
                    shape = RoundedCornerShape(2.dp)
                ) {
                    TextButton(
                        onClick = onToggleLang,
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                        modifier = Modifier.height(36.dp)
                    ) {
                        Text(if (lang == "ar") "EN" else "عربي", color = MaqamColors.Champagne, style = MaterialTheme.typography.labelLarge)
                    }
                }
                TextButton(onClick = onFinish) {
                    Text(tr(lang, "تخطي", "Skip"), color = MaqamColors.InkLight, style = MaterialTheme.typography.labelLarge)
                }
            }
        }

        // Safe-area bottom editorial block (ZERO clipping on gesture bar or 3-button nav!)
        Column(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = 22.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(modifier = Modifier.width(24.dp).height(1.dp).background(MaqamColors.Bronze))
                Text(
                    text = tr(lang, "عرض معماري تصوري · V5.1", "CONCEPTUAL SHOWCASE · V5.1"),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaqamColors.Champagne
                )
            }
            Text(
                text = title,
                style = MaterialTheme.typography.displayLarge,
                color = MaqamColors.InkLight
            )
            Text(
                text = desc,
                style = MaterialTheme.typography.bodyLarge,
                color = MaqamColors.InkMuted
            )

            // Refined hairline progress bar
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(top = 6.dp, bottom = 8.dp)
            ) {
                slides.indices.forEach { i ->
                    val w by animateDpAsState(
                        targetValue = if (i == step) 38.dp else 14.dp,
                        animationSpec = tween(320),
                        label = "dot_w"
                    )
                    Box(
                        modifier = Modifier
                            .height(2.5.dp)
                            .width(w)
                            .background(if (i == step) MaqamColors.Bronze else MaqamColors.LineStrong)
                    )
                }
            }

            Button(
                onClick = { if (step < slides.lastIndex) step++ else onFinish() },
                colors = ButtonDefaults.buttonColors(
                    containerColor = MaqamColors.Bronze,
                    contentColor = MaqamColors.Obsidian
                ),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth().height(54.dp)
            ) {
                Text(
                    text = if (step < slides.lastIndex) tr(lang, "التالي", "Continue") else tr(lang, "ابدأ الاستكشاف", "Enter MAQAM"),
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 15.sp, fontWeight = FontWeight.Bold)
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    lang: String,
    projects: List<ProjectEntity>,
    units: List<UnitEntity>,
    materials: List<MaterialEntity>,
    isRefreshing: Boolean,
    errorBanner: String?,
    unreadCount: Int,
    onRefresh: () -> Unit,
    onOpenExplore: () -> Unit,
    onOpenMasterplan: () -> Unit,
    onOpenVideoReel: () -> Unit,
    onOpenVirtualTour: () -> Unit,
    onOpenBookTour: () -> Unit,
    onOpenUnit: (String) -> Unit,
    onOpenNotifications: () -> Unit,
    onToggleLang: () -> Unit
) {
    val haptic = LocalHapticFeedback.current
    val daylightModes = listOf(
        Triple(R.drawable.hero_dawn_aerial, tr(lang, "الفجر", "Dawn"), "06:15"),
        Triple(R.drawable.ext_pool_noon, tr(lang, "الظهيرة", "Noon"), "12:30"),
        Triple(R.drawable.hero_golden_hour, tr(lang, "الغروب", "Golden"), "17:45"),
        Triple(R.drawable.ext_night_sanctuary, tr(lang, "الليل", "Night"), "21:30")
    )
    var selectedLight by remember { mutableIntStateOf(2) }

    val fallbackCollectionImages = mapOf(
        "cliff-pavilions" to R.drawable.ext_cliff_profile,
        "light-terraces" to R.drawable.ext_light_terraces,
        "panorama-crown" to R.drawable.ext_panorama_crown
    )
    val fallbackMatImages = mapOf(
        "roman-travertine" to R.drawable.mat_travertine_detail,
        "charcoal-basalt" to R.drawable.mat_basalt_water,
        "aged-bronze" to R.drawable.mat_bronze_louvers,
        "smoked-oak" to R.drawable.mat_smoked_oak
    )

    PullToRefreshBox(
        isRefreshing = isRefreshing,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian),
            contentPadding = PaddingValues(bottom = 32.dp)
        ) {
            // Cinematic Full-Bleed Daylight Hero
            item {
                Box(modifier = Modifier.fillMaxWidth().height(540.dp)) {
                    Crossfade(
                        targetState = daylightModes[selectedLight].first,
                        animationSpec = tween(600),
                        label = "hero_daylight"
                    ) { imgRes ->
                        Image(
                            painter = painterResource(imgRes),
                            contentDescription = tr(lang, "مشهد مَقَام المعماري", "MAQAM architectural vista"),
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    0.0f to MaqamColors.Obsidian.copy(alpha = 0.72f),
                                    0.28f to Color.Transparent,
                                    0.62f to MaqamColors.Obsidian.copy(alpha = 0.25f),
                                    1.0f to MaqamColors.Obsidian
                                )
                            )
                    )

                    // Top floating editorial header
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .padding(horizontal = 18.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            MaqamBrandMark(28.dp)
                            Column {
                                Text("مَقَام", style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                                Text("MAQAM", style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Surface(
                                color = MaqamColors.Obsidian.copy(alpha = 0.50f),
                                border = BorderStroke(1.dp, MaqamColors.LineStrong),
                                shape = RoundedCornerShape(2.dp)
                            ) {
                                TextButton(
                                    onClick = onToggleLang,
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 2.dp),
                                    modifier = Modifier.height(34.dp)
                                ) {
                                    Text(if (lang == "ar") "EN" else "عربي", color = MaqamColors.Champagne, style = MaterialTheme.typography.labelSmall)
                                }
                            }
                            Surface(
                                color = MaqamColors.Obsidian.copy(alpha = 0.50f),
                                border = BorderStroke(1.dp, MaqamColors.LineStrong),
                                shape = RoundedCornerShape(2.dp)
                            ) {
                                IconButton(onClick = onOpenNotifications, modifier = Modifier.size(34.dp)) {
                                    Box {
                                        Icon(Icons.Outlined.Notifications, contentDescription = tr(lang, "الإشعارات", "Notifications"), tint = MaqamColors.InkLight, modifier = Modifier.size(18.dp))
                                        if (unreadCount > 0) {
                                            Box(
                                                modifier = Modifier
                                                    .align(Alignment.TopEnd)
                                                    .size(7.dp)
                                                    .clip(RoundedCornerShape(50))
                                                    .background(MaqamColors.Bronze)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Bottom hero typography + daylight chips + primary CTAs
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(modifier = Modifier.width(20.dp).height(1.dp).background(MaqamColors.Bronze))
                            Text(
                                text = tr(lang, "رأس السَّديم · مساكن الجرف الساحلي", "RAS AL-SADEEM · CLIFFSIDE SANCTUARIES"),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaqamColors.Champagne
                            )
                        }
                        Text(
                            text = tr(lang, "حيث يسكن الضوء في الحجر", "Where Light Inhabits Stone"),
                            style = MaterialTheme.typography.displayLarge,
                            color = MaqamColors.InkLight
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.horizontalScroll(rememberScrollState())
                        ) {
                            daylightModes.forEachIndexed { idx, (_, label, clock) ->
                                val selected = selectedLight == idx
                                FilterChip(
                                    selected = selected,
                                    onClick = {
                                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                        selectedLight = idx
                                    },
                                    label = {
                                        Text(
                                            "$label · $clock",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (selected) MaqamColors.Champagne else MaqamColors.InkMuted
                                        )
                                    },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.24f),
                                        containerColor = MaqamColors.Obsidian.copy(alpha = 0.62f)
                                    ),
                                    border = FilterChipDefaults.filterChipBorder(
                                        enabled = true,
                                        selected = selected,
                                        borderColor = MaqamColors.LineStrong,
                                        selectedBorderColor = MaqamColors.Bronze
                                    )
                                )
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(top = 6.dp)) {
                            Button(
                                onClick = onOpenExplore,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = MaqamColors.Bronze,
                                    contentColor = MaqamColors.Obsidian
                                ),
                                shape = RoundedCornerShape(2.dp),
                                modifier = Modifier.weight(1f).height(48.dp)
                            ) {
                                Text(tr(lang, "استكشف المساكن", "Explore Residences"), style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold))
                            }
                            OutlinedButton(
                                onClick = onOpenVideoReel,
                                border = BorderStroke(1.dp, MaqamColors.LineStrong),
                                shape = RoundedCornerShape(2.dp),
                                modifier = Modifier.height(48.dp)
                            ) {
                                Icon(Icons.Outlined.PlayCircle, contentDescription = null, tint = MaqamColors.Champagne, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr(lang, "الفيلم", "Film"), color = MaqamColors.InkLight, style = MaterialTheme.typography.labelLarge)
                            }
                        }
                    }
                }
            }

            // Editorial metrics strip
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp)
                        .border(BorderStroke(0.5.dp, MaqamColors.LineSubtle))
                        .background(MaqamColors.Basalt)
                        .padding(vertical = 14.dp, horizontal = 12.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    EditorialStat("44", tr(lang, "مسكناً محدوداً", "Residences"))
                    Box(modifier = Modifier.width(1.dp).height(26.dp).background(MaqamColors.LineSubtle))
                    EditorialStat("\u2066285–840\u2069", tr(lang, "متر مربع", "Sq. Meters"))
                    Box(modifier = Modifier.width(1.dp).height(26.dp).background(MaqamColors.LineSubtle))
                    EditorialStat("270°", tr(lang, "إطلالة بحرية", "Sea Panorama"))
                }
            }

            if (errorBanner != null) {
                item {
                    Surface(
                        color = MaqamColors.Basalt,
                        border = BorderStroke(1.dp, MaqamColors.ErrorTone.copy(alpha = 0.5f)),
                        modifier = Modifier.fillMaxWidth().padding(16.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(errorBanner, style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkLight, modifier = Modifier.weight(1f))
                            IconButton(onClick = onRefresh) {
                                Icon(Icons.Outlined.Refresh, contentDescription = null, tint = MaqamColors.Champagne)
                            }
                        }
                    }
                }
            }

            // Quick Actions Strip
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    QuickActionTile(
                        icon = Icons.Outlined.ViewInAr,
                        title = tr(lang, "المجسم المعماري", "3D Filament"),
                        subtitle = tr(lang, "ثلاثي الأبعاد", "PBR Maquette"),
                        onClick = onOpenMasterplan,
                        modifier = Modifier.weight(1f)
                    )
                    QuickActionTile(
                        icon = Icons.Outlined.Panorama,
                        title = tr(lang, "جولة داخلية", "Tour"),
                        subtitle = tr(lang, "غرف وخامات", "Interiors"),
                        onClick = onOpenVirtualTour,
                        modifier = Modifier.weight(1f)
                    )
                    QuickActionTile(
                        icon = Icons.Outlined.CalendarMonth,
                        title = tr(lang, "احجز زيارة", "Book Visit"),
                        subtitle = tr(lang, "خاصة / افتراضية", "Private"),
                        onClick = onOpenBookTour,
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Architectural Collections
            item {
                SectionHeader(
                    eyebrow = tr(lang, "المجموعات المعمارية", "COLLECTIONS"),
                    title = tr(lang, "ثلاث شخصيات معمارية", "Three Architectural Chapters")
                )
            }

            item {
                if (projects.isEmpty()) {
                    SkeletonBlock(height = 220.dp, modifier = Modifier.padding(horizontal = 16.dp))
                } else {
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        items(projects, key = { it.slug }) { proj ->
                            val fallbackRes = fallbackCollectionImages[proj.slug] ?: R.drawable.ext_cliff_profile
                            Column(
                                modifier = Modifier
                                    .width(276.dp)
                                    .clip(RoundedCornerShape(2.dp))
                                    .background(MaqamColors.Basalt)
                                    .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
                                    .clickable { onOpenExplore() }
                            ) {
                                AsyncImage(
                                    model = proj.heroImage,
                                    placeholder = painterResource(fallbackRes),
                                    error = painterResource(fallbackRes),
                                    contentDescription = tr(lang, proj.nameAr, proj.nameEn),
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxWidth().aspectRatio(16f / 10f)
                                )
                                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text(tr(lang, proj.nameAr, proj.nameEn), style = MaterialTheme.typography.headlineMedium, color = MaqamColors.InkLight, maxLines = 1)
                                    Text(tr(lang, proj.taglineAr, proj.taglineEn), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkMuted, maxLines = 2)
                                    HorizontalDivider(color = MaqamColors.LineSubtle, modifier = Modifier.padding(vertical = 4.dp))
                                    Text(
                                        text = "${tr(lang, "تبدأ من", "From")} ${formatUsd(proj.startingPrice)}",
                                        style = MaterialTheme.typography.labelLarge,
                                        color = MaqamColors.Champagne
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Featured Residences
            item {
                Spacer(Modifier.height(26.dp))
                SectionHeader(
                    eyebrow = tr(lang, "مساكن مختارة", "FEATURED RESIDENCES"),
                    title = tr(lang, "نماذج متاحة للاستكشاف", "Available Sanctuaries")
                )
            }

            items(units.filter { it.status == "available" }.take(4), key = { it.code }) { unit ->
                FeaturedUnitRow(lang = lang, unit = unit, onClick = { onOpenUnit(unit.code) })
            }

            // Materials Palette
            if (materials.isNotEmpty()) {
                item {
                    Spacer(Modifier.height(26.dp))
                    SectionHeader(
                        eyebrow = tr(lang, "لوحة الخامات", "MATERIALITY"),
                        title = tr(lang, "حجر، برونز، بلوط مدخّن", "Stone, Bronze & Smoked Oak")
                    )
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(materials, key = { it.slug }) { mat ->
                            val matFallback = fallbackMatImages[mat.slug] ?: R.drawable.mat_travertine_detail
                            Column(
                                modifier = Modifier
                                    .width(196.dp)
                                    .background(MaqamColors.Basalt)
                                    .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
                            ) {
                                AsyncImage(
                                    model = mat.image,
                                    placeholder = painterResource(matFallback),
                                    error = painterResource(matFallback),
                                    contentDescription = tr(lang, mat.nameAr, mat.nameEn),
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxWidth().height(116.dp)
                                )
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text(tr(lang, mat.nameAr, mat.nameEn), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight, maxLines = 1)
                                    Text(tr(lang, mat.finishAr, mat.finishEn), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkMuted, maxLines = 2)
                                }
                            }
                        }
                    }
                }
            }

            // Conceptual Showcase Disclaimer
            item {
                Spacer(Modifier.height(26.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp)
                        .border(1.dp, MaqamColors.LineStrong, RoundedCornerShape(2.dp))
                        .background(MaqamColors.Basalt)
                        .padding(16.dp)
                ) {
                    Text(
                        text = tr(
                            lang,
                            "مشروع تجريبي تصوري: جميع العقارات والأسعار والمخططات والنموذج ثلاثي الأبعاد نموذج عرض معماري رقمي وليست عروضاً عقارية حقيقية للبيع.",
                            "Conceptual Showcase: All properties, pricing, plans, and 3D models are fictional architectural demonstrations, not live real estate offerings."
                        ),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaqamColors.InkMuted
                    )
                }
            }
        }
    }
}

@Composable
private fun EditorialStat(value: String, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(value, style = MaterialTheme.typography.titleLarge, color = MaqamColors.Champagne)
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaqamColors.InkMuted)
    }
}

@Composable
private fun QuickActionTile(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(2.dp))
            .background(MaqamColors.Basalt)
            .border(1.dp, MaqamColors.LineStrong, RoundedCornerShape(2.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 14.dp, horizontal = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Icon(icon, contentDescription = null, tint = MaqamColors.Bronze, modifier = Modifier.size(20.dp))
        Text(title, style = MaterialTheme.typography.labelLarge, color = MaqamColors.InkLight, maxLines = 1)
        Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaqamColors.InkMuted, maxLines = 1)
    }
}

@Composable
fun SectionHeader(eyebrow: String, title: String) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(modifier = Modifier.width(18.dp).height(1.dp).background(MaqamColors.Bronze))
            Text(eyebrow, style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
        }
        Text(title, style = MaterialTheme.typography.headlineLarge, color = MaqamColors.InkLight)
    }
}

@Composable
fun FeaturedUnitRow(lang: String, unit: UnitEntity, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 6.dp)
            .clip(RoundedCornerShape(2.dp))
            .background(MaqamColors.Basalt)
            .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
            .clickable(onClick = onClick)
            .padding(12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val fallback = localDrawableForImage(unit.heroImage)
        AsyncImage(
            model = unit.heroImage,
            placeholder = painterResource(fallback),
            error = painterResource(fallback),
            contentDescription = tr(lang, unit.titleAr, unit.titleEn),
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(96.dp).clip(RoundedCornerShape(2.dp))
        )
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("\u2066${unit.code}\u2069", style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                StatusPill(lang, unit.status)
            }
            Text(tr(lang, unit.titleAr, unit.titleEn), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight, maxLines = 1)
            Text(
                if (lang == "ar") "${unit.areaSqm} م² · ${unit.bedrooms} غرف · ${unit.bathrooms} حمامات"
                else "${unit.areaSqm} m² · ${unit.bedrooms} BR · ${unit.bathrooms} BA",
                style = MaterialTheme.typography.bodyMedium,
                color = MaqamColors.InkMuted
            )
            Text("\u2066${formatUsd(unit.price)}\u2069", style = MaterialTheme.typography.titleMedium, color = MaqamColors.Champagne)
        }
    }
}

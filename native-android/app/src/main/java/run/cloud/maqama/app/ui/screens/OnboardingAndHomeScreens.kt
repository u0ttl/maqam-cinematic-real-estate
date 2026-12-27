package run.cloud.maqama.app.ui.screens

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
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
            tr(lang, "تجربة معمارية أصلية تستعرض مساكن مَقَام فوق الجرف البازلتي.", "A native architectural showcase of cantilevered cliffside residences.")
        ),
        Triple(
            R.drawable.hero_dawn_aerial,
            tr(lang, "مخطط ثلاثي الأبعاد تفاعلي", "Interactive 3D Masterplan"),
            tr(lang, "دوّر المجسم واستكشف الإضاءة بين الفجر والظهيرة والغروب والليل.", "Orbit the procedural maquette across dawn, noon, dusk, and night.")
        ),
        Triple(
            R.drawable.hero_twilight_blue,
            tr(lang, "مزامنة حيّة وتصفح دون إنترنت", "Live Sync & Offline Access"),
            tr(lang, "تُحفظ المفضلة والطلبات محلياً وتُزامن مع الخادم عند عودة الاتصال.", "Favorites and inquiries cache locally and sync automatically when online.")
        )
    )
    var step by remember { mutableIntStateOf(0) }
    val (drawableId, title, desc) = slides[step]

    Box(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        Crossfade(targetState = drawableId, animationSpec = tween(550), label = "onboarding_bg") { resId ->
            Image(
                painter = painterResource(resId),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0f to MaqamColors.Obsidian.copy(alpha = 0.55f),
                        0.5f to MaqamColors.Obsidian.copy(alpha = 0.45f),
                        1f to MaqamColors.Obsidian.copy(alpha = 0.96f)
                    )
                )
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 48.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            MaqamBrandMark(30.dp)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = onToggleLang) {
                    Text(if (lang == "ar") "EN" else "عربي", color = MaqamColors.Champagne)
                }
                TextButton(onClick = onFinish) {
                    Text(tr(lang, "تخطي", "Skip"), color = MaqamColors.InkLight)
                }
            }
        }

        Column(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = tr(lang, "عرض عقاري تصوري", "CONCEPTUAL SHOWCASE"),
                style = MaterialTheme.typography.labelSmall
            )
            Text(text = title, style = MaterialTheme.typography.displayLarge)
            Text(text = desc, style = MaterialTheme.typography.bodyLarge, color = MaqamColors.InkMuted)

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(vertical = 4.dp)) {
                slides.indices.forEach { i ->
                    Box(
                        modifier = Modifier
                            .height(3.dp)
                            .width(if (i == step) 32.dp else 12.dp)
                            .background(if (i == step) MaqamColors.Bronze else MaqamColors.LineStrong)
                    )
                }
            }

            Button(
                onClick = { if (step < slides.lastIndex) step++ else onFinish() },
                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text(
                    text = if (step < slides.lastIndex) tr(lang, "التالي", "Continue") else tr(lang, "ابدأ الاستكشاف", "Enter MAQAM"),
                    fontWeight = FontWeight.SemiBold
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

    PullToRefreshBox(
        isRefreshing = isRefreshing,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian),
            contentPadding = PaddingValues(bottom = 28.dp)
        ) {
            // Cinematic Hero Stage (bundled drawable for instant cold start & offline beauty)
            item {
                Box(modifier = Modifier.fillMaxWidth().height(500.dp)) {
                    Crossfade(
                        targetState = daylightModes[selectedLight].first,
                        animationSpec = tween(550),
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
                                    0f to MaqamColors.Obsidian.copy(alpha = 0.68f),
                                    0.45f to Color.Transparent,
                                    1f to MaqamColors.Obsidian
                                )
                            )
                    )

                    // Top bar overlay
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 14.dp),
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
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            TextButton(onClick = onToggleLang) {
                                Text(if (lang == "ar") "EN" else "عربي", color = MaqamColors.Champagne)
                            }
                            IconButton(onClick = onOpenNotifications) {
                                Box {
                                    Icon(Icons.Outlined.Notifications, contentDescription = tr(lang, "الإشعارات", "Notifications"), tint = MaqamColors.InkLight)
                                    if (unreadCount > 0) {
                                        Box(
                                            modifier = Modifier
                                                .align(Alignment.TopEnd)
                                                .size(8.dp)
                                                .clip(RoundedCornerShape(50))
                                                .background(MaqamColors.Bronze)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Bottom hero copy + Daylight switcher + CTAs
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = tr(lang, "رأس السَّديم · مساكن الجرف الساحلي (تصوري)", "RAS AL-SADEEM · CONCEPTUAL CLIFFSIDE"),
                            style = MaterialTheme.typography.labelSmall
                        )
                        Text(
                            text = tr(lang, "حيث يسكن الضوء في الحجر", "Where Light Inhabits Stone"),
                            style = MaterialTheme.typography.displayLarge
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.horizontalScroll(rememberScrollState())
                        ) {
                            daylightModes.forEachIndexed { idx, (_, label, _) ->
                                FilterChip(
                                    selected = selectedLight == idx,
                                    onClick = {
                                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                        selectedLight = idx
                                    },
                                    label = { Text(label, style = MaterialTheme.typography.labelSmall) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.28f),
                                        selectedLabelColor = MaqamColors.Champagne,
                                        containerColor = MaqamColors.Obsidian.copy(alpha = 0.65f),
                                        labelColor = MaqamColors.InkMuted
                                    ),
                                    border = FilterChipDefaults.filterChipBorder(
                                        enabled = true,
                                        selected = selectedLight == idx,
                                        borderColor = MaqamColors.LineStrong,
                                        selectedBorderColor = MaqamColors.Bronze
                                    )
                                )
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(top = 4.dp)) {
                            Button(
                                onClick = onOpenExplore,
                                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                                shape = RoundedCornerShape(2.dp),
                                modifier = Modifier.weight(1f).height(46.dp)
                            ) {
                                Text(tr(lang, "استكشف المساكن", "Explore Residences"), fontWeight = FontWeight.SemiBold)
                            }
                            OutlinedButton(
                                onClick = onOpenVideoReel,
                                border = BorderStroke(1.dp, MaqamColors.LineStrong),
                                shape = RoundedCornerShape(2.dp),
                                modifier = Modifier.height(46.dp)
                            ) {
                                Icon(Icons.Outlined.PlayCircle, contentDescription = null, tint = MaqamColors.Champagne, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr(lang, "الفيلم", "Film"), color = MaqamColors.InkLight)
                            }
                        }
                    }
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

            // Quick Actions Strip (3D Masterplan + Virtual Tour + Book Tour)
            item {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    QuickActionTile(
                        icon = Icons.Outlined.ViewInAr,
                        title = tr(lang, "مجسم ٣D", "3D Maquette"),
                        subtitle = tr(lang, "مخطط تفاعلي", "Interactive"),
                        onClick = onOpenMasterplan,
                        modifier = Modifier.weight(1f)
                    )
                    QuickActionTile(
                        icon = Icons.Outlined.Panorama,
                        title = tr(lang, "جولة داخلية", "Tour"),
                        subtitle = tr(lang, "غرف وخامات", "Rooms & stone"),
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
                    SkeletonBlock(height = 200.dp, modifier = Modifier.padding(horizontal = 16.dp))
                } else {
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(projects, key = { it.slug }) { proj ->
                            Column(
                                modifier = Modifier
                                    .width(268.dp)
                                    .clip(RoundedCornerShape(2.dp))
                                    .background(MaqamColors.Basalt)
                                    .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
                                    .clickable { onOpenExplore() }
                            ) {
                                AsyncImage(
                                    model = proj.heroImage,
                                    contentDescription = tr(lang, proj.nameAr, proj.nameEn),
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxWidth().aspectRatio(16f / 10f)
                                )
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(tr(lang, proj.nameAr, proj.nameEn), style = MaterialTheme.typography.titleLarge)
                                    Text(tr(lang, proj.taglineAr, proj.taglineEn), style = MaterialTheme.typography.bodyMedium, maxLines = 2)
                                    Spacer(Modifier.height(4.dp))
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
                Spacer(Modifier.height(22.dp))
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
                    Spacer(Modifier.height(22.dp))
                    SectionHeader(
                        eyebrow = tr(lang, "لوحة الخامات", "MATERIALITY"),
                        title = tr(lang, "حجر، برونز، بلوط مدخّن", "Stone, Bronze & Smoked Oak")
                    )
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(materials, key = { it.slug }) { mat ->
                            Column(
                                modifier = Modifier
                                    .width(190.dp)
                                    .background(MaqamColors.Basalt)
                                    .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
                            ) {
                                AsyncImage(
                                    model = mat.image,
                                    contentDescription = tr(lang, mat.nameAr, mat.nameEn),
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxWidth().height(110.dp)
                                )
                                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(tr(lang, mat.nameAr, mat.nameEn), style = MaterialTheme.typography.titleMedium, maxLines = 1)
                                    Text(tr(lang, mat.finishAr, mat.finishEn), style = MaterialTheme.typography.bodyMedium, maxLines = 2)
                                }
                            }
                        }
                    }
                }
            }

            // Conceptual Showcase Disclaimer
            item {
                Spacer(Modifier.height(22.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp)
                        .border(1.dp, MaqamColors.LineStrong, RoundedCornerShape(2.dp))
                        .background(MaqamColors.Basalt)
                        .padding(14.dp)
                ) {
                    Text(
                        text = tr(
                            lang,
                            "مشروع تجريبي تصوري: جميع العقارات والأسعار والمخططات والصور نموذج عرض رقمي وليست عروضاً عقارية حقيقية للبيع.",
                            "Conceptual Showcase: All properties, prices, plans, and visuals are fictional demonstration assets, not live real estate offerings."
                        ),
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }
    }
}

@Composable
private fun QuickActionTile(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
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
            .padding(vertical = 12.dp, horizontal = 10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(3.dp)
    ) {
        Icon(icon, contentDescription = null, tint = MaqamColors.Bronze, modifier = Modifier.size(18.dp))
        Text(title, style = MaterialTheme.typography.labelLarge, maxLines = 1)
        Text(subtitle, style = MaterialTheme.typography.labelSmall, color = MaqamColors.InkMuted, maxLines = 1)
    }
}

@Composable
fun SectionHeader(eyebrow: String, title: String) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Text(eyebrow, style = MaterialTheme.typography.labelSmall)
        Text(title, style = MaterialTheme.typography.headlineMedium)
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
            .padding(10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(
            model = unit.heroImage,
            contentDescription = tr(lang, unit.titleAr, unit.titleEn),
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(92.dp).clip(RoundedCornerShape(2.dp))
        )
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(unit.code, style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                StatusPill(lang, unit.status)
            }
            Text(tr(lang, unit.titleAr, unit.titleEn), style = MaterialTheme.typography.titleMedium, maxLines = 1)
            Text("${unit.areaSqm} m² · ${unit.bedrooms} BR", style = MaterialTheme.typography.bodyMedium)
            Text(formatUsd(unit.price), style = MaterialTheme.typography.titleMedium, color = MaqamColors.Champagne)
        }
    }
}

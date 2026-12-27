package run.cloud.maqama.app.ui.screens

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTransformGestures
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.RestartAlt
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import run.cloud.maqama.app.BuildConfig
import run.cloud.maqama.app.R
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.ui.components.FilamentMaquetteView
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.theme.MaqamColors

/**
 * Interactive Google Filament PBR 3D Masterplan backed by the custom Blender GLB (`assets/models/maqam-estate.glb`).
 * Supports real dynamic directional sunlight & IBL (Dawn/Noon/Golden/Night), emissive night windows,
 * touch orbit/pinch-zoom/pan, real exploded floor separation via Filament TransformManager,
 * collection camera framing, and a high-res aerial fallback for battery saving.
 */
@Composable
fun Masterplan3DScreen(
    lang: String,
    projects: List<ProjectEntity>,
    units: List<UnitEntity>,
    reduceMotion: Boolean,
    onOpenUnit: (String) -> Unit
) {
    var lightMode by remember { mutableIntStateOf(2) } // 0 dawn, 1 noon, 2 golden, 3 night
    var explode by remember { mutableFloatStateOf(0f) }
    var selectedZone by remember { mutableStateOf("all") }
    var resetSignal by remember { mutableIntStateOf(0) }
    var useAerialFallback by remember { mutableStateOf(reduceMotion) }

    val zones = listOf(
        Triple("all", tr(lang, "المجمع الكامل", "Full Estate"), ""),
        Triple("cliff-pavilions", tr(lang, "أجنحة الجرف", "Cliff Pavilions"), "cliff-pavilions"),
        Triple("light-terraces", tr(lang, "تراسات الضوء", "Light Terraces"), "light-terraces"),
        Triple("panorama-crown", tr(lang, "دار البانوراما", "Panorama Crown"), "panorama-crown")
    )

    val matchingUnits = if (selectedZone == "all") {
        units.take(3)
    } else {
        units.filter { it.projectSlug == selectedZone }.take(3)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian),
        contentPadding = PaddingValues(bottom = 28.dp)
    ) {
        item {
            Column(
                modifier = Modifier.statusBarsPadding().padding(horizontal = 16.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(modifier = Modifier.width(18.dp).height(1.dp).background(MaqamColors.Bronze))
                    Text(tr(lang, "مخطط ثلاثي الأبعاد تفاعلي · PBR", "GOOGLE FILAMENT PBR · BLENDER GLB"), style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                }
                Text(tr(lang, "المخطط المعماري ثلاثي الأبعاد", "3D Architectural Masterplan"), style = MaterialTheme.typography.headlineLarge, color = MaqamColors.InkLight)
                Text(
                    tr(
                        lang,
                        "تصور معماري ثلاثي الأبعاد مخصص من Blender بخامات واقعية وإضاءة ديناميكية (وليس مسحاً لمشروع قائم).",
                        "Custom conceptual Blender GLB estate with real PBR materials, IBL, and soft shadows."
                    ),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaqamColors.InkMuted
                )
            }
        }

        // Full-width real Filament 3D Viewport
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(400.dp)
                    .background(MaqamColors.Basalt)
                    .border(1.dp, MaqamColors.LineStrong)
            ) {
                if (useAerialFallback) {
                    Image(
                        painter = painterResource(
                            when (lightMode) {
                                0 -> R.drawable.hero_dawn_aerial
                                1 -> R.drawable.ext_pool_noon
                                3 -> R.drawable.ext_night_sanctuary
                                else -> R.drawable.hero_golden_hour
                            }
                        ),
                        contentDescription = tr(lang, "منظور جوي للمخطط العام", "Aerial masterplan fallback"),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    var filamentState by remember { mutableStateOf(run.cloud.maqama.app.ui.components.FilamentViewerState.LOADING) }
                    FilamentMaquetteView(
                        lightMode = lightMode,
                        explode = explode,
                        selectedZone = selectedZone,
                        resetSignal = resetSignal,
                        onStateChange = { filamentState = it },
                        onFallbackNeeded = { useAerialFallback = true }
                    )
                    if (filamentState == run.cloud.maqama.app.ui.components.FilamentViewerState.LOADING ||
                        filamentState == run.cloud.maqama.app.ui.components.FilamentViewerState.READY) {
                        Surface(
                            color = MaqamColors.Obsidian.copy(alpha = 0.72f),
                            border = BorderStroke(1.dp, MaqamColors.LineStrong),
                            shape = RoundedCornerShape(2.dp),
                            modifier = Modifier.align(Alignment.Center)
                        ) {
                            Text(
                                text = tr(lang, "جارٍ تجهيز المشهد ثلاثي الأبعاد...", "Preparing 3D scene..."),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaqamColors.Champagne,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                            )
                        }
                    }
                }

                // Bottom micro hint gradient
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .fillMaxWidth()
                        .height(52.dp)
                        .background(Brush.verticalGradient(listOf(Color.Transparent, MaqamColors.Obsidian.copy(alpha = 0.72f))))
                )
                Text(
                    text = if (useAerialFallback) {
                        tr(lang, "وضع الصورة الجوية (توفير البطارية)", "Aerial Fallback Active (Battery Saver)")
                    } else {
                        tr(lang, "اسحب للتدوير · إصبعان للتكبير والتحريك", "Drag to orbit · Pinch to zoom")
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = MaqamColors.Champagne,
                    modifier = Modifier.align(Alignment.BottomStart).padding(12.dp)
                )

                // Reset Camera Icon
                Surface(
                    color = MaqamColors.Obsidian.copy(alpha = 0.76f),
                    border = BorderStroke(1.dp, MaqamColors.LineStrong),
                    shape = RoundedCornerShape(2.dp),
                    modifier = Modifier.align(Alignment.TopEnd).padding(10.dp)
                ) {
                    IconButton(onClick = {
                        explode = 0f
                        selectedZone = "all"
                        resetSignal++
                    }) {
                        Icon(Icons.Outlined.RestartAlt, contentDescription = tr(lang, "إعادة الكاميرا", "Reset camera"), tint = MaqamColors.Champagne)
                    }
                }
            }
        }

        // Ergonomic Controls Panel
        item {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(tr(lang, "الإضاءة الشمسية والبيئية", "Solar Lighting & IBL"), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf(
                        0 to tr(lang, "الفجر", "Dawn"),
                        1 to tr(lang, "الظهيرة", "Noon"),
                        2 to tr(lang, "الغروب", "Golden"),
                        3 to tr(lang, "الليل", "Night")
                    ).forEach { (idx, lbl) ->
                        val active = lightMode == idx
                        FilterChip(
                            selected = active,
                            onClick = { lightMode = idx },
                            label = { Text(lbl, color = if (active) MaqamColors.Champagne else MaqamColors.InkMuted) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.24f)),
                            border = FilterChipDefaults.filterChipBorder(enabled = true, selected = active, borderColor = MaqamColors.LineStrong, selectedBorderColor = MaqamColors.Bronze)
                        )
                    }
                }

                // Real GLB Node Transform Exploded Floors
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(tr(lang, "تفكيك الطوابق المعمارية", "Exploded Floor Tiers"), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                        Text("${(explode * 100).toInt()}%", style = MaterialTheme.typography.labelLarge, color = MaqamColors.Champagne)
                    }
                    Slider(
                        value = explode,
                        onValueChange = { explode = it },
                        enabled = !useAerialFallback,
                        colors = SliderDefaults.colors(
                            thumbColor = MaqamColors.Bronze,
                            activeTrackColor = MaqamColors.Bronze,
                            inactiveTrackColor = MaqamColors.LineStrong
                        )
                    )
                }

                // Camera Collection Focus
                Text(tr(lang, "تركيز الكاميرا على المجموعة", "Camera Focus"), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    zones.forEach { (id, lbl, _) ->
                        val active = selectedZone == id
                        FilterChip(
                            selected = active,
                            onClick = { selectedZone = id },
                            label = { Text(lbl, color = if (active) MaqamColors.Champagne else MaqamColors.InkMuted) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.24f)),
                            border = FilterChipDefaults.filterChipBorder(enabled = true, selected = active, borderColor = MaqamColors.LineStrong, selectedBorderColor = MaqamColors.Bronze)
                        )
                    }
                }

                Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(tr(lang, "وضع الصورة الجوية", "Aerial Photo Fallback"), style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
                            Text(tr(lang, "موصى به للهواتف الضعيفة أو توفير البطارية.", "Recommended for battery saving."), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkMuted)
                        }
                        Switch(
                            checked = useAerialFallback,
                            onCheckedChange = { useAerialFallback = it },
                            colors = SwitchDefaults.colors(checkedThumbColor = MaqamColors.Obsidian, checkedTrackColor = MaqamColors.Bronze)
                        )
                    }
                }

                val selectedProj = projects.find { it.slug == selectedZone }
                if (selectedProj != null) {
                    Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.Bronze.copy(alpha = 0.6f)), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Text(tr(lang, selectedProj.nameAr, selectedProj.nameEn), style = MaterialTheme.typography.headlineMedium, color = MaqamColors.InkLight)
                            Text(tr(lang, selectedProj.descriptionAr, selectedProj.descriptionEn), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkMuted, maxLines = 3)
                            Text("${tr(lang, "تبدأ من", "From")} ${formatUsd(selectedProj.startingPrice)}", style = MaterialTheme.typography.labelLarge, color = MaqamColors.Champagne)
                        }
                    }
                }

                if (matchingUnits.isNotEmpty()) {
                    Text(tr(lang, "الوحدات المرتبطة", "Associated Residences"), style = MaterialTheme.typography.titleLarge, color = MaqamColors.InkLight)
                    matchingUnits.forEach { u ->
                        FeaturedUnitRow(lang = lang, unit = u, onClick = { onOpenUnit(u.code) })
                    }
                }
            }
        }
    }
}

@Composable
fun VirtualTourScreen(lang: String, onBack: () -> Unit, onBookTour: () -> Unit) {
    val rooms = listOf(
        Triple(R.drawable.int_living_gallery, tr(lang, "صالة المعيشة المزدوجة", "Double-Height Salon"), tr(lang, "ترافرتين مصقول وموقد بازلتي بإطلالة بحرية مفتوحة.", "Honed travertine walls and basalt hearth framing the bay.")),
        Triple(R.drawable.int_kitchen_dining, tr(lang, "المطبخ وصالة الطعام", "Kitchen & Dining"), tr(lang, "جزيرة ترافرتين بطول 5 أمتار وخزائن بلوط مدخّن.", "5m monolithic travertine island paired with smoked oak.")),
        Triple(R.drawable.int_master_suite, tr(lang, "الجناح الرئيسي", "Master Suite"), tr(lang, "زاوية زجاجية معلقة وشرائح برونز معتّق للخصوصية.", "Cantilevered corner glazing shaded by fluted bronze louvers.")),
        Triple(R.drawable.int_spa_bathroom, tr(lang, "حمام السبا الحجري", "Stone Spa Bath"), tr(lang, "حوض منحوت من كتلة ترافرتين واحدة مع إضاءة نهارية.", "Freestanding carved travertine soaking vessel in daylight."))
    )
    var idx by remember { mutableIntStateOf(0) }
    var scale by remember { mutableFloatStateOf(1f) }
    var offsetX by remember { mutableFloatStateOf(0f) }
    var offsetY by remember { mutableFloatStateOf(0f) }
    val (imgRes, title, desc) = rooms[idx]

    Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        Row(
            modifier = Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = tr(lang, "رجوع", "Back"), tint = MaqamColors.InkLight)
            }
            Column {
                Text(tr(lang, "جولة داخلية (صور متعددة عالية الدقة)", "MULTI-ROOM SHOWCASE (HIGH-RES)"), style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                Text(title, style = MaterialTheme.typography.titleLarge, color = MaqamColors.InkLight)
            }
        }

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .pointerInput(idx) {
                    detectTransformGestures { _, pan, zoom, _ ->
                        val next = (scale * zoom).coerceIn(1f, 2.8f)
                        scale = next
                        if (next > 1f) {
                            offsetX = (offsetX + pan.x).coerceIn(-360f, 360f)
                            offsetY = (offsetY + pan.y).coerceIn(-360f, 360f)
                        } else {
                            offsetX = 0f; offsetY = 0f
                        }
                    }
                }
        ) {
            Crossfade(targetState = imgRes, animationSpec = tween(480), label = "tour_room", modifier = Modifier.fillMaxSize()) { res ->
                Image(
                    painter = painterResource(res),
                    contentDescription = title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer(
                            scaleX = scale,
                            scaleY = scale,
                            translationX = offsetX,
                            translationY = offsetY
                        )
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaqamColors.Basalt)
                .navigationBarsPadding()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(desc, style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkLight)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                rooms.forEachIndexed { i, (_, label, _) ->
                    val active = idx == i
                    FilterChip(
                        selected = active,
                        onClick = { idx = i; scale = 1f; offsetX = 0f; offsetY = 0f },
                        label = { Text(label, color = if (active) MaqamColors.Champagne else MaqamColors.InkMuted) },
                        colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f)),
                        border = FilterChipDefaults.filterChipBorder(enabled = true, selected = active, borderColor = MaqamColors.LineStrong, selectedBorderColor = MaqamColors.Bronze)
                    )
                }
            }
            Button(
                onClick = onBookTour,
                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text(tr(lang, "احجز جولة خاصة أو افتراضية", "Book Private or Virtual Tour"), style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold))
            }
        }
    }
}

@Composable
fun VideoReelScreen(lang: String, onBack: () -> Unit) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val player = remember {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri("${BuildConfig.APP_SITE_URL}/videos/maqam-motion-reel.mp4"))
            prepare()
            playWhenReady = true
        }
    }
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_PAUSE) player.pause()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            player.release()
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).navigationBarsPadding()) {
        Row(
            modifier = Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = tr(lang, "رجوع", "Back"), tint = MaqamColors.InkLight)
            }
            Column {
                Text(tr(lang, "الفيلم المعماري (مونتاج حركي فوتوغرافي)", "MOTION REEL (PHOTOGRAPHIC)"), style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                Text(tr(lang, "مَقَام — رأس السَّديم", "MAQAM — Ras Al-Sadeem"), style = MaterialTheme.typography.titleLarge, color = MaqamColors.InkLight)
            }
        }
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply { this.player = player }
            },
            modifier = Modifier.fillMaxWidth().aspectRatio(16f / 9f)
        )
        Text(
            tr(
                lang,
                "يتم تشغيل هذا المقطع عبر Media3 ExoPlayer مباشرة من الخادم. المقطع مونتاج حركة Ken Burns للصور المعمارية الأصلية وليس تصوير درون حقيقي.",
                "Streamed natively with Media3 ExoPlayer. This reel is a photographic Ken Burns montage, not live drone footage."
            ),
            style = MaterialTheme.typography.bodyMedium,
            color = MaqamColors.InkMuted,
            modifier = Modifier.padding(16.dp)
        )
    }
}

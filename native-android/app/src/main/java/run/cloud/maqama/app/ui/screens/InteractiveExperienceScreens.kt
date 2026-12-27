package run.cloud.maqama.app.ui.screens

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.padding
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
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import run.cloud.maqama.app.BuildConfig
import run.cloud.maqama.app.R
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.theme.MaqamColors
import kotlin.math.cos
import kotlin.math.sin

private data class Vec3(val x: Float, val y: Float, val z: Float)

private data class BuildingVolume(
    val id: String,
    val titleAr: String,
    val titleEn: String,
    val cx: Float,
    val cz: Float,
    val w: Float,
    val d: Float,
    val h: Float,
    val baseY: Float,
    val roofColor: Color
)

/**
 * Interactive procedural native 3D architectural maquette rendered in Jetpack Compose Canvas.
 * Supports touch orbit/rotate, pinch-to-zoom, exploded tier separation, solar lighting modes,
 * building selection, and low-end static aerial fallback.
 * Transparently labeled as a conceptual procedural maquette (not a photorealistic GLB scan).
 */
@Composable
fun Masterplan3DScreen(
    lang: String,
    projects: List<ProjectEntity>,
    units: List<UnitEntity>,
    reduceMotion: Boolean,
    onOpenUnit: (String) -> Unit
) {
    var yaw by remember { mutableFloatStateOf(0.68f) }
    var pitch by remember { mutableFloatStateOf(0.52f) }
    var zoom by remember { mutableFloatStateOf(1.0f) }
    var explode by remember { mutableFloatStateOf(0f) }
    var lightMode by remember { mutableIntStateOf(2) } // 0 dawn, 1 noon, 2 dusk, 3 night
    var useAerialFallback by remember { mutableStateOf(reduceMotion) }
    var selectedZone by remember { mutableStateOf("cliff-pavilions") }

    val volumes = remember {
        listOf(
            BuildingVolume("cliff-pavilions", "أجنحة الجرف", "Cliff Pavilions", -1.9f, 1.3f, 2.2f, 1.2f, 0.9f, 0.25f, Color(0xFFD6C9B6)),
            BuildingVolume("light-terraces", "تراسات الضوء", "Light Terraces", 0.2f, 0.0f, 2.6f, 1.5f, 1.45f, 0.55f, Color(0xFFCBBBA4)),
            BuildingVolume("panorama-crown", "دار البانوراما", "Panorama Crown", 2.0f, -1.2f, 1.7f, 1.4f, 2.15f, 0.9f, Color(0xFFE0D2BC))
        )
    }

    val skyTop = when (lightMode) {
        0 -> Color(0xFF283044)
        1 -> Color(0xFF3E5568)
        2 -> Color(0xFF2E221A)
        else -> Color(0xFF0A0C12)
    }
    val skyBottom = when (lightMode) {
        0 -> Color(0xFF8B6A5A)
        1 -> Color(0xFF7B93A2)
        2 -> Color(0xFF6B4C30)
        else -> Color(0xFF141820)
    }
    val ambientFactor = when (lightMode) {
        0 -> 0.85f
        1 -> 1.0f
        2 -> 0.78f
        else -> 0.45f
    }
    val matchingUnits = units.filter { it.projectSlug == selectedZone }.take(3)

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian),
        contentPadding = PaddingValues(bottom = 28.dp)
    ) {
        item {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(tr(lang, "المخطط العام التفاعلي", "INTERACTIVE MASTERPLAN"), style = MaterialTheme.typography.labelSmall)
                Text(tr(lang, "مجسم معماري ثلاثي الأبعاد", "Procedural 3D Maquette"), style = MaterialTheme.typography.headlineLarge)
                Text(
                    tr(
                        lang,
                        "مجسم إجرائي تفاعلي (تصوري) لتوضيح الكتل والطوابق والإضاءة؛ وليس ملف مسح فوتوغرافي.",
                        "Conceptual procedural 3D maquette illustrating massing, tiers, and solar light."
                    ),
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(340.dp)
                    .background(Brush.verticalGradient(listOf(skyTop, skyBottom)))
                    .border(1.dp, MaqamColors.LineStrong)
                    .pointerInput(useAerialFallback) {
                        if (!useAerialFallback) {
                            detectTransformGestures { _, pan, gestureZoom, _ ->
                                yaw += pan.x * 0.008f
                                pitch = (pitch + pan.y * 0.006f).coerceIn(0.22f, 1.15f)
                                zoom = (zoom * gestureZoom).coerceIn(0.65f, 1.85f)
                            }
                        }
                    }
            ) {
                if (useAerialFallback) {
                    Image(
                        painter = painterResource(R.drawable.hero_dawn_aerial),
                        contentDescription = tr(lang, "منظور جوي للمخطط العام", "Aerial masterplan fallback"),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cx = size.width / 2f
                        val cy = size.height * 0.62f
                        val scale = size.minDimension * 0.135f * zoom

                        fun project(v: Vec3): Offset {
                            val rx = v.x * cos(yaw) - v.z * sin(yaw)
                            val rz = v.x * sin(yaw) + v.z * cos(yaw)
                            val ry = v.y * cos(pitch) - rz * sin(pitch)
                            return Offset(cx + rx * scale, cy - ry * scale)
                        }

                        // Basalt cliff plinth base
                        val baseCorners = listOf(
                            Vec3(-4.2f, 0f, -3.2f),
                            Vec3(4.2f, 0f, -3.2f),
                            Vec3(4.2f, 0f, 3.2f),
                            Vec3(-4.2f, 0f, 3.2f)
                        ).map(::project)
                        val basePath = Path().apply {
                            moveTo(baseCorners[0].x, baseCorners[0].y)
                            baseCorners.drop(1).forEach { lineTo(it.x, it.y) }
                            close()
                        }
                        drawPath(basePath, color = Color(0xFF1F1E1B))
                        drawPath(basePath, color = MaqamColors.Bronze.copy(alpha = 0.35f), style = Stroke(1.5f))

                        // Mirror pool slab along the cliff edge
                        val poolCorners = listOf(
                            Vec3(-3.3f, 0.08f, 2.0f),
                            Vec3(1.8f, 0.08f, 2.0f),
                            Vec3(1.8f, 0.08f, 2.85f),
                            Vec3(-3.3f, 0.08f, 2.85f)
                        ).map(::project)
                        val poolPath = Path().apply {
                            moveTo(poolCorners[0].x, poolCorners[0].y)
                            poolCorners.drop(1).forEach { lineTo(it.x, it.y) }
                            close()
                        }
                        drawPath(poolPath, color = if (lightMode == 3) Color(0xFF1C3847) else Color(0xFF2B5466))

                        // Sort volumes back-to-front by rotated depth
                        val sorted = volumes.sortedBy {
                            it.cx * sin(yaw) + it.cz * cos(yaw)
                        }

                        sorted.forEachIndexed { idx, vol ->
                            val selected = vol.id == selectedZone
                            val lift = explode * idx * 0.65f
                            val y0 = vol.baseY + lift
                            val y1 = y0 + vol.h
                            val hw = vol.w / 2f
                            val hd = vol.d / 2f

                            val b = listOf(
                                Vec3(vol.cx - hw, y0, vol.cz - hd),
                                Vec3(vol.cx + hw, y0, vol.cz - hd),
                                Vec3(vol.cx + hw, y0, vol.cz + hd),
                                Vec3(vol.cx - hw, y0, vol.cz + hd)
                            ).map(::project)
                            val t = listOf(
                                Vec3(vol.cx - hw, y1, vol.cz - hd),
                                Vec3(vol.cx + hw, y1, vol.cz - hd),
                                Vec3(vol.cx + hw, y1, vol.cz + hd),
                                Vec3(vol.cx - hw, y1, vol.cz + hd)
                            ).map(::project)

                            val roof = vol.roofColor.copy(alpha = 0.96f)
                            val sideA = Color(
                                (0.28f * ambientFactor + 0.06f).coerceIn(0f, 1f),
                                (0.25f * ambientFactor + 0.05f).coerceIn(0f, 1f),
                                (0.20f * ambientFactor + 0.05f).coerceIn(0f, 1f)
                            )
                            val sideB = Color(
                                (0.16f * ambientFactor + 0.04f).coerceIn(0f, 1f),
                                (0.15f * ambientFactor + 0.04f).coerceIn(0f, 1f),
                                (0.13f * ambientFactor + 0.04f).coerceIn(0f, 1f)
                            )

                            val faces = listOf(
                                listOf(b[0], b[1], t[1], t[0]) to sideB,
                                listOf(b[1], b[2], t[2], t[1]) to sideA,
                                listOf(b[2], b[3], t[3], t[2]) to sideA,
                                listOf(b[3], b[0], t[0], t[3]) to sideB
                            )
                            faces.forEach { (pts, col) ->
                                val path = Path().apply {
                                    moveTo(pts[0].x, pts[0].y)
                                    pts.drop(1).forEach { lineTo(it.x, it.y) }
                                    close()
                                }
                                drawPath(path, color = col)
                                drawPath(
                                    path,
                                    color = if (selected) MaqamColors.Champagne else MaqamColors.Bronze.copy(alpha = 0.35f),
                                    style = Stroke(if (selected) 2.5f else 1f)
                                )
                            }

                            // Night warm window strip glow
                            if (lightMode == 3) {
                                val wy = y0 + vol.h * 0.55f
                                val wp1 = project(Vec3(vol.cx - hw * 0.8f, wy, vol.cz + hd + 0.01f))
                                val wp2 = project(Vec3(vol.cx + hw * 0.8f, wy, vol.cz + hd + 0.01f))
                                drawLine(Color(0xFFFFCA7A), wp1, wp2, strokeWidth = 5f)
                            }

                            val topPath = Path().apply {
                                moveTo(t[0].x, t[0].y)
                                t.drop(1).forEach { lineTo(it.x, it.y) }
                                close()
                            }
                            drawPath(topPath, color = if (selected) MaqamColors.Champagne else roof)
                            drawPath(topPath, color = MaqamColors.Obsidian.copy(alpha = 0.5f), style = Stroke(1f))
                        }
                    }
                }

                // Reset Camera Icon
                Surface(
                    color = MaqamColors.Obsidian.copy(alpha = 0.72f),
                    shape = RoundedCornerShape(2.dp),
                    modifier = Modifier.align(Alignment.TopEnd).padding(10.dp)
                ) {
                    IconButton(onClick = { yaw = 0.68f; pitch = 0.52f; zoom = 1.0f; explode = 0f }) {
                        Icon(Icons.Outlined.RestartAlt, contentDescription = tr(lang, "إعادة الكاميرا", "Reset camera"), tint = MaqamColors.Champagne)
                    }
                }
            }
        }

        // Controls Panel (kept cleanly below 3D canvas for mobile ergonomics)
        item {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf(
                        0 to tr(lang, "الفجر", "Dawn"),
                        1 to tr(lang, "الظهيرة", "Noon"),
                        2 to tr(lang, "الغروب", "Dusk"),
                        3 to tr(lang, "الليل", "Night")
                    ).forEach { (idx, lbl) ->
                        FilterChip(
                            selected = lightMode == idx,
                            onClick = { lightMode = idx },
                            label = { Text(lbl) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f))
                        )
                    }
                }

                Text(tr(lang, "تفكيك الطبقات المعمارية", "Exploded Tier Separation"), style = MaterialTheme.typography.labelLarge)
                Slider(
                    value = explode,
                    onValueChange = { explode = it },
                    colors = SliderDefaults.colors(thumbColor = MaqamColors.Bronze, activeTrackColor = MaqamColors.Bronze)
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(tr(lang, "وضع الصورة الجوية (توفير البطارية)", "Aerial Fallback (Battery Saver)"), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkLight)
                    Switch(checked = useAerialFallback, onCheckedChange = { useAerialFallback = it })
                }

                // Collection selector
                Text(tr(lang, "اختر المبنى / المجموعة", "Select Collection"), style = MaterialTheme.typography.titleMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    volumes.forEach { vol ->
                        FilterChip(
                            selected = selectedZone == vol.id,
                            onClick = { selectedZone = vol.id },
                            label = { Text(tr(lang, vol.titleAr, vol.titleEn)) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.28f))
                        )
                    }
                }

                val selectedProj = projects.find { it.slug == selectedZone }
                if (selectedProj != null) {
                    Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineStrong), modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(tr(lang, selectedProj.nameAr, selectedProj.nameEn), style = MaterialTheme.typography.titleLarge)
                            Text(tr(lang, selectedProj.descriptionAr, selectedProj.descriptionEn), style = MaterialTheme.typography.bodyMedium, maxLines = 3)
                            Text("${tr(lang, "تبدأ من", "From")} ${formatUsd(selectedProj.startingPrice)}", color = MaqamColors.Champagne)
                        }
                    }
                }

                matchingUnits.forEach { u ->
                    FeaturedUnitRow(lang = lang, unit = u, onClick = { onOpenUnit(u.code) })
                }
            }
        }
    }
}

@Composable
fun VirtualTourScreen(lang: String, onBack: () -> Unit, onBookTour: () -> Unit) {
    val rooms = listOf(
        Triple("https://maqama.cloud.run/images/int-living-gallery.webp", tr(lang, "صالة المعيشة المزدوجة", "Double-Height Salon"), tr(lang, "ترافرتين مصقول وموقد بازلتي بإطلالة بحرية مفتوحة.", "Honed travertine walls and basalt hearth framing the bay.")),
        Triple("https://maqama.cloud.run/images/int-kitchen-dining.webp", tr(lang, "المطبخ وصالة الطعام", "Kitchen & Dining"), tr(lang, "جزيرة ترافرتين بطول ٥ أمتار وخزائن بلوط مدخّن.", "5m monolithic travertine island paired with smoked oak.")),
        Triple("https://maqama.cloud.run/images/int-master-suite.webp", tr(lang, "الجناح الرئيسي", "Master Suite"), tr(lang, "زاوية زجاجية معلقة وشرائح برونز معتّق للخصوصية.", "Cantilevered corner glazing shaded by fluted bronze louvers.")),
        Triple("https://maqama.cloud.run/images/int-spa-bathroom.webp", tr(lang, "حمام السبا الحجري", "Stone Spa Bath"), tr(lang, "حوض منحوت من كتلة ترافرتين واحدة مع إضاءة نهارية.", "Freestanding carved travertine soaking vessel in daylight."))
    )
    var idx by remember { mutableIntStateOf(0) }
    val (imgUrl, title, desc) = rooms[idx]

    Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        Row(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, tint = MaqamColors.InkLight)
            }
            Column {
                Text(tr(lang, "جولة الغرف التفاعلية (صور متعددة)", "MULTI-ROOM SHOWCASE"), style = MaterialTheme.typography.labelSmall)
                Text(title, style = MaterialTheme.typography.titleLarge)
            }
        }

        Crossfade(targetState = imgUrl, label = "tour_room", modifier = Modifier.weight(1f).fillMaxWidth()) { src ->
            AsyncImage(model = src, contentDescription = title, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
        }

        Column(modifier = Modifier.fillMaxWidth().background(MaqamColors.Basalt).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(desc, style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkLight)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                rooms.forEachIndexed { i, (_, label, _) ->
                    FilterChip(
                        selected = idx == i,
                        onClick = { idx = i },
                        label = { Text(label) },
                        colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f))
                    )
                }
            }
            Button(
                onClick = onBookTour,
                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(tr(lang, "احجز جولة خاصة أو افتراضية", "Book Private or Virtual Tour"))
            }
        }
    }
}

@Composable
fun VideoReelScreen(lang: String, onBack: () -> Unit) {
    val context = LocalContext.current
    val player = remember {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri("${BuildConfig.APP_SITE_URL}/videos/maqam-motion-reel.mp4"))
            prepare()
            playWhenReady = true
        }
    }
    DisposableEffect(Unit) {
        onDispose { player.release() }
    }

    Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        Row(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, tint = MaqamColors.InkLight)
            }
            Column {
                Text(tr(lang, "الفيلم المعماري (مونتاج حركي فوتوغرافي)", "MOTION REEL (PHOTOGRAPHIC)"), style = MaterialTheme.typography.labelSmall)
                Text(tr(lang, "مَقَام — رأس السَّديم", "MAQAM — Ras Al-Sadeem"), style = MaterialTheme.typography.titleLarge)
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
            modifier = Modifier.padding(16.dp)
        )
    }
}

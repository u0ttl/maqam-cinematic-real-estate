package run.cloud.maqama.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.ui.res.painterResource
import run.cloud.maqama.app.R
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Balance
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.FilterList
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import run.cloud.maqama.app.data.local.ProjectEntity
import run.cloud.maqama.app.data.local.UnitEntity
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.LocalizedPairDto
import run.cloud.maqama.app.data.repository.SubmitOutcome
import run.cloud.maqama.app.ui.components.SkeletonBlock
import run.cloud.maqama.app.ui.components.StatusPill
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.shareText
import run.cloud.maqama.app.ui.components.statusLabel
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.components.unitTypeLabel
import run.cloud.maqama.app.ui.theme.MaqamColors
import run.cloud.maqama.app.ui.theme.localDrawableForImage
import run.cloud.maqama.app.ui.viewmodel.UnitFilterState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExploreScreen(
    lang: String,
    projects: List<ProjectEntity>,
    units: List<UnitEntity>,
    filter: UnitFilterState,
    favorites: Set<String>,
    compareList: Set<String>,
    isRefreshing: Boolean,
    onRefresh: () -> Unit,
    onUpdateFilter: ((UnitFilterState) -> UnitFilterState) -> Unit,
    onResetFilters: () -> Unit,
    onToggleFavorite: (String) -> Unit,
    onToggleCompare: (String) -> Unit,
    onOpenUnit: (String) -> Unit
) {
    var showSheet by remember { mutableStateOf(false) }
    val haptic = LocalHapticFeedback.current

    Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian)) {
        // Search & Filter header with safe status bar padding
        Column(modifier = Modifier.statusBarsPadding().padding(horizontal = 16.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(tr(lang, "استكشاف المساكن", "EXPLORE RESIDENCES"), style = MaterialTheme.typography.labelSmall)
                    Text(tr(lang, "${units.size} وحدة متطابقة", "${units.size} matching residences"), style = MaterialTheme.typography.headlineMedium)
                }
                OutlinedButton(
                    onClick = { showSheet = true },
                    border = BorderStroke(1.dp, MaqamColors.Bronze),
                    shape = RoundedCornerShape(2.dp)
                ) {
                    Icon(Icons.Outlined.FilterList, contentDescription = null, tint = MaqamColors.Champagne, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(tr(lang, "تصفية", "Filter"), color = MaqamColors.Champagne)
                }
            }

            OutlinedTextField(
                value = filter.query,
                onValueChange = { q -> onUpdateFilter { it.copy(query = q) } },
                placeholder = { Text(tr(lang, "ابحث برمز الوحدة أو الاسم...", "Search by code or title...")) },
                leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null, tint = MaqamColors.Bronze) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        PullToRefreshBox(isRefreshing = isRefreshing, onRefresh = onRefresh, modifier = Modifier.fillMaxSize()) {
            LazyColumn(
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
                modifier = Modifier.fillMaxSize()
            ) {
                if (units.isEmpty() && isRefreshing) {
                    items(3) { SkeletonBlock(220.dp) }
                } else if (units.isEmpty()) {
                    item {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .border(1.dp, MaqamColors.LineSubtle)
                                .background(MaqamColors.Basalt)
                                .padding(28.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Text(tr(lang, "لا توجد وحدات مطابقة للبحث", "No matching residences"), style = MaterialTheme.typography.titleLarge)
                            Text(tr(lang, "جرّب تخفيف الفلاتر لإظهار المزيد من النتائج.", "Reset or widen your filters to view more residences."), style = MaterialTheme.typography.bodyMedium)
                            OutlinedButton(onClick = onResetFilters, shape = RoundedCornerShape(2.dp)) {
                                Text(tr(lang, "إعادة ضبط الفلاتر", "Reset Filters"), color = MaqamColors.Champagne)
                            }
                        }
                    }
                } else {
                    items(units, key = { it.code }) { unit ->
                        val isFav = favorites.contains(unit.code)
                        val isCmp = compareList.contains(unit.code)
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(2.dp))
                                .background(MaqamColors.Basalt)
                                .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
                                .clickable { onOpenUnit(unit.code) }
                        ) {
                            Box {
                                val fallbackDrawable = localDrawableForImage(unit.heroImage)
                                AsyncImage(
                                    model = unit.heroImage,
                                    placeholder = painterResource(fallbackDrawable),
                                    error = painterResource(fallbackDrawable),
                                    contentDescription = tr(lang, unit.titleAr, unit.titleEn),
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.fillMaxWidth().aspectRatio(16f / 10f)
                                )
                                Row(
                                    modifier = Modifier.align(Alignment.TopEnd).padding(8.dp),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Surface(color = MaqamColors.Obsidian.copy(alpha = 0.78f), shape = RoundedCornerShape(2.dp)) {
                                        IconButton(onClick = {
                                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                            onToggleFavorite(unit.code)
                                        }, modifier = Modifier.size(38.dp)) {
                                            Icon(
                                                if (isFav) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder,
                                                contentDescription = tr(lang, "المفضلة", "Favorite"),
                                                tint = if (isFav) MaqamColors.Champagne else MaqamColors.InkLight,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                    Surface(color = MaqamColors.Obsidian.copy(alpha = 0.78f), shape = RoundedCornerShape(2.dp)) {
                                        IconButton(onClick = { onToggleCompare(unit.code) }, modifier = Modifier.size(38.dp)) {
                                            Icon(
                                                Icons.Outlined.Balance,
                                                contentDescription = tr(lang, "مقارنة", "Compare"),
                                                tint = if (isCmp) MaqamColors.Bronze else MaqamColors.InkLight,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                }
                            }
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text("\u2066${unit.code}\u2069 · ${unitTypeLabel(lang, unit.type)}", style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
                                    StatusPill(lang, unit.status)
                                }
                                Text(tr(lang, unit.titleAr, unit.titleEn), style = MaterialTheme.typography.titleLarge, color = MaqamColors.InkLight)
                                Text(
                                    if (lang == "ar") {
                                        "${unit.projectNameAr} · ${unit.areaSqm} م² · ${unit.bedrooms} غرف · ${unit.bathrooms} حمامات"
                                    } else {
                                        "${unit.projectNameEn} · ${unit.areaSqm} m² · ${unit.bedrooms} BR · ${unit.bathrooms} BA"
                                    },
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaqamColors.InkMuted
                                )
                                Text("\u2066${formatUsd(unit.price)}\u2069", style = MaterialTheme.typography.titleLarge, color = MaqamColors.Champagne)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showSheet) {
        ModalBottomSheet(
            onDismissRequest = { showSheet = false },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = MaqamColors.Basalt
        ) {
            Column(modifier = Modifier.navigationBarsPadding().padding(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(tr(lang, "تصفية وترتيب الوحدات", "Filter & Sort"), style = MaterialTheme.typography.headlineMedium)

                Text(tr(lang, "النوع", "Type"), style = MaterialTheme.typography.labelLarge)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf("all" to tr(lang, "الكل", "All"), "villa" to tr(lang, "فيلا", "Villa"), "residence" to tr(lang, "مسكن", "Residence"), "penthouse" to tr(lang, "بنتهاوس", "Penthouse")).forEach { (k, lbl) ->
                        FilterChip(
                            selected = filter.type == k,
                            onClick = { onUpdateFilter { it.copy(type = k) } },
                            label = { Text(lbl) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f))
                        )
                    }
                }

                Text(tr(lang, "الحالة", "Status"), style = MaterialTheme.typography.labelLarge)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf("all" to tr(lang, "الكل", "All"), "available" to tr(lang, "متاحة", "Available"), "reserved" to tr(lang, "محجوزة", "Reserved"), "sold" to tr(lang, "مباعة", "Sold")).forEach { (k, lbl) ->
                        FilterChip(
                            selected = filter.status == k,
                            onClick = { onUpdateFilter { it.copy(status = k) } },
                            label = { Text(lbl) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f))
                        )
                    }
                }

                Text(tr(lang, "الترتيب", "Sort"), style = MaterialTheme.typography.labelLarge)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf(
                        "price_asc" to tr(lang, "السعر ↑", "Price ↑"),
                        "price_desc" to tr(lang, "السعر ↓", "Price ↓"),
                        "area_desc" to tr(lang, "المساحة ↓", "Area ↓"),
                        "bedrooms_desc" to tr(lang, "الغرف ↓", "Bedrooms ↓")
                    ).forEach { (k, lbl) ->
                        FilterChip(
                            selected = filter.sortBy == k,
                            onClick = { onUpdateFilter { it.copy(sortBy = k) } },
                            label = { Text(lbl) },
                            colors = FilterChipDefaults.filterChipColors(selectedContainerColor = MaqamColors.Bronze.copy(alpha = 0.25f))
                        )
                    }
                }

                if (projects.isNotEmpty()) {
                    Text(tr(lang, "المجموعة", "Collection"), style = MaterialTheme.typography.labelLarge)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                        FilterChip(
                            selected = filter.projectSlug == "all",
                            onClick = { onUpdateFilter { it.copy(projectSlug = "all") } },
                            label = { Text(tr(lang, "الكل", "All")) }
                        )
                        projects.forEach { p ->
                            FilterChip(
                                selected = filter.projectSlug == p.slug,
                                onClick = { onUpdateFilter { it.copy(projectSlug = p.slug) } },
                                label = { Text(tr(lang, p.nameAr, p.nameEn)) }
                            )
                        }
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp, top = 8.dp)) {
                    OutlinedButton(onClick = { onResetFilters(); showSheet = false }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) {
                        Text(tr(lang, "إعادة الضبط", "Reset"), color = MaqamColors.InkLight)
                    }
                    Button(
                        onClick = { showSheet = false },
                        colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(2.dp)
                    ) {
                        Text(tr(lang, "تطبيق", "Apply"), fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
fun UnitDetailScreen(
    lang: String,
    unit: UnitEntity?,
    isFav: Boolean,
    isCmp: Boolean,
    onBack: () -> Unit,
    onToggleFavorite: (String) -> Unit,
    onToggleCompare: (String) -> Unit,
    onBookTour: (String) -> Unit,
    onSubmitInquiry: (InquiryRequestDto, (SubmitOutcome) -> Unit) -> Unit
) {
    val context = LocalContext.current
    val gson = remember { Gson() }
    if (unit == null) {
        Column(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).padding(24.dp), verticalArrangement = Arrangement.Center) {
            Text(tr(lang, "الوحدة غير متوفرة حالياً", "Residence not found"), style = MaterialTheme.typography.headlineMedium)
            Spacer(Modifier.height(12.dp))
            OutlinedButton(onClick = onBack, shape = RoundedCornerShape(2.dp)) {
                Text(tr(lang, "رجوع", "Back"), color = MaqamColors.Champagne)
            }
        }
        return
    }

    val gallery = remember(unit.galleryJson) {
        runCatching {
            gson.fromJson<List<String>>(unit.galleryJson, object : TypeToken<List<String>>() {}.type)
        }.getOrDefault(listOf(unit.heroImage)).ifEmpty { listOf(unit.heroImage) }
    }
    val features = remember(unit.featuresJson) {
        runCatching {
            gson.fromJson<List<LocalizedPairDto>>(unit.featuresJson, object : TypeToken<List<LocalizedPairDto>>() {}.type)
        }.getOrDefault(emptyList())
    }
    val pagerState = rememberPagerState(pageCount = { gallery.size })

    var fullName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var submitStatus by remember { mutableStateOf<String?>(null) }
    var submitting by remember { mutableStateOf(false) }

    LazyColumn(modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).navigationBarsPadding().imePadding(), contentPadding = PaddingValues(bottom = 32.dp)) {
        item {
            Box(modifier = Modifier.fillMaxWidth().height(340.dp)) {
                HorizontalPager(state = pagerState, modifier = Modifier.fillMaxSize()) { idx ->
                    val fallback = localDrawableForImage(gallery[idx])
                    AsyncImage(
                        model = gallery[idx],
                        placeholder = painterResource(fallback),
                        error = painterResource(fallback),
                        contentDescription = tr(lang, unit.titleAr, unit.titleEn),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth().statusBarsPadding().padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Surface(color = MaqamColors.Obsidian.copy(alpha = 0.72f), border = BorderStroke(1.dp, MaqamColors.LineStrong), shape = RoundedCornerShape(2.dp)) {
                        IconButton(onClick = onBack) {
                            Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = tr(lang, "رجوع", "Back"), tint = MaqamColors.InkLight)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Surface(color = MaqamColors.Obsidian.copy(alpha = 0.72f), border = BorderStroke(1.dp, MaqamColors.LineStrong), shape = RoundedCornerShape(2.dp)) {
                            IconButton(onClick = {
                                shareText(
                                    context,
                                    "${unit.code} · MAQAM",
                                    "${tr(lang, unit.titleAr, unit.titleEn)} — ${formatUsd(unit.price)}\nhttps://maqama.cloud.run/units/${unit.code}"
                                )
                            }) {
                                Icon(Icons.Outlined.Share, contentDescription = tr(lang, "مشاركة", "Share"), tint = MaqamColors.InkLight)
                            }
                        }
                        Surface(color = MaqamColors.Obsidian.copy(alpha = 0.72f), border = BorderStroke(1.dp, MaqamColors.LineStrong), shape = RoundedCornerShape(2.dp)) {
                            IconButton(onClick = { onToggleFavorite(unit.code) }) {
                                Icon(if (isFav) Icons.Outlined.Favorite else Icons.Outlined.FavoriteBorder, contentDescription = tr(lang, "المفضلة", "Favorite"), tint = if (isFav) MaqamColors.Champagne else MaqamColors.InkLight)
                            }
                        }
                    }
                }
                Text(
                    "${pagerState.currentPage + 1} / ${gallery.size}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaqamColors.InkLight,
                    modifier = Modifier
                        .align(Alignment.BottomEnd)
                        .padding(12.dp)
                        .background(MaqamColors.Obsidian.copy(alpha = 0.75f))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }
        }

        item {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("${unit.code} · ${unitTypeLabel(lang, unit.type)}", style = MaterialTheme.typography.labelSmall)
                    StatusPill(lang, unit.status)
                }
                Text(tr(lang, unit.titleAr, unit.titleEn), style = MaterialTheme.typography.headlineLarge)
                Text(formatUsd(unit.price), style = MaterialTheme.typography.headlineMedium, color = MaqamColors.Champagne)
                Text(tr(lang, unit.summaryAr, unit.summaryEn), style = MaterialTheme.typography.bodyLarge, color = MaqamColors.InkMuted)

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = { onBookTour(unit.code) },
                        colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                        shape = RoundedCornerShape(2.dp),
                        modifier = Modifier.weight(1f).height(46.dp)
                    ) {
                        Text(tr(lang, "احجز جولة لهذه الوحدة", "Book Viewing"), fontWeight = FontWeight.SemiBold)
                    }
                    OutlinedButton(
                        onClick = { onToggleCompare(unit.code) },
                        border = BorderStroke(1.dp, if (isCmp) MaqamColors.Bronze else MaqamColors.LineStrong),
                        shape = RoundedCornerShape(2.dp),
                        modifier = Modifier.height(46.dp)
                    ) {
                        Icon(Icons.Outlined.Balance, contentDescription = null, tint = MaqamColors.Champagne, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(tr(lang, "مقارنة", "Compare"), color = MaqamColors.InkLight)
                    }
                }

                // Specs grid
                Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        SpecCell(tr(lang, "الداخلية", "Area"), if (lang == "ar") "${unit.areaSqm} م²" else "${unit.areaSqm} m²")
                        SpecCell(tr(lang, "التراس", "Terrace"), if (lang == "ar") "${unit.terraceSqm} م²" else "${unit.terraceSqm} m²")
                        SpecCell(tr(lang, "الغرف", "BR / BA"), "${unit.bedrooms} / ${unit.bathrooms}")
                        SpecCell(tr(lang, "الطابق", "Floor"), "${unit.floor}")
                    }
                }

                // Native Schematic Floor Plan Canvas
                Text(tr(lang, "المخطط المعماري التوضيحي (تصوري)", "Schematic Floor Plan (Conceptual)"), style = MaterialTheme.typography.titleMedium)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(170.dp)
                        .background(MaqamColors.Basalt)
                        .border(1.dp, MaqamColors.LineStrong)
                        .padding(14.dp)
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val w = size.width
                        val h = size.height
                        drawRect(MaqamColors.Bronze.copy(alpha = 0.7f), Offset(0f, 0f), Size(w, h), style = Stroke(3f))
                        drawLine(MaqamColors.LineStrong, Offset(w * 0.55f, 0f), Offset(w * 0.55f, h * 0.72f), strokeWidth = 3f)
                        drawLine(MaqamColors.LineStrong, Offset(0f, h * 0.72f), Offset(w, h * 0.72f), strokeWidth = 3f)
                        drawRect(Color(0xFF1D3036), Offset(w * 0.08f, h * 0.78f), Size(w * 0.84f, h * 0.16f))
                        drawRect(MaqamColors.Champagne.copy(alpha = 0.2f), Offset(w * 0.6f, h * 0.08f), Size(w * 0.34f, h * 0.56f))
                    }
                    Text(
                        "${tr(lang, "التوجيه:", "Exposure:")} ${tr(lang, unit.orientationAr, unit.orientationEn)}",
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier.align(Alignment.TopStart).padding(6.dp)
                    )
                }

                if (features.isNotEmpty()) {
                    Text(tr(lang, "المزايا المعمارية", "Architectural Highlights"), style = MaterialTheme.typography.titleMedium)
                    features.forEach { f ->
                        Text("• ${tr(lang, f.ar, f.en)}", style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkLight)
                    }
                }

                HorizontalDivider(color = MaqamColors.LineSubtle, modifier = Modifier.padding(vertical = 8.dp))

                // Direct Unit Inquiry Form (real server confirmation + offline WorkManager queue)
                Text(tr(lang, "استفسار مباشر عن الوحدة", "Direct Unit Inquiry"), style = MaterialTheme.typography.titleLarge)
                OutlinedTextField(value = fullName, onValueChange = { fullName = it }, label = { Text(tr(lang, "الاسم الكامل", "Full Name")) }, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text(tr(lang, "البريد الإلكتروني", "Email")) }, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text(tr(lang, "الهاتف (اختياري)", "Phone (optional)")) }, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = message, onValueChange = { message = it }, label = { Text(tr(lang, "رسالتك (٨ أحرف على الأقل)", "Message (min 8 chars)")) }, minLines = 3, modifier = Modifier.fillMaxWidth())

                if (submitStatus != null) {
                    Text(submitStatus!!, style = MaterialTheme.typography.bodyMedium, color = MaqamColors.Champagne)
                }
                Button(
                    onClick = {
                        if (fullName.trim().length < 2 || !email.contains("@") || message.trim().length < 8) {
                            submitStatus = tr(lang, "يرجى إكمال الاسم والبريد الصحيح ورسالة لا تقل عن ٨ أحرف.", "Please provide a valid name, email, and message (8+ chars).")
                            return@Button
                        }
                        submitting = true
                        onSubmitInquiry(
                            InquiryRequestDto(fullName.trim(), email.trim(), phone.trim(), "residence", unit.code, message.trim())
                        ) { out ->
                            submitting = false
                            submitStatus = when (out) {
                                is SubmitOutcome.Received -> tr(lang, "استلم الخادم الاستفسار برقم #${out.serverId} (قيد المراجعة).", "Server received inquiry #${out.serverId} (pending review).")
                                is SubmitOutcome.QueuedOffline -> tr(lang, "حُفظ الطلب محلياً وسيُرسل تلقائياً عند عودة الاتصال.", "Saved offline — will sync automatically when reconnected.")
                                is SubmitOutcome.NeedsCorrection -> tr(lang, out.messageAr, out.messageEn)
                                SubmitOutcome.DuplicatePrevented -> tr(lang, "جاري إرسال نفس الطلب بالفعل.", "This submission is already in flight.")
                                is SubmitOutcome.Failed -> tr(lang, out.messageAr, out.messageEn)
                            }
                            if (out is SubmitOutcome.Received || out is SubmitOutcome.QueuedOffline) {
                                fullName = ""; email = ""; phone = ""; message = ""
                            }
                        }
                    },
                    enabled = !submitting,
                    colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                    shape = RoundedCornerShape(2.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text(if (submitting) tr(lang, "جاري الإرسال...", "Sending...") else tr(lang, "إرسال الاستفسار", "Send Inquiry"), fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun SpecCell(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaqamColors.InkMuted)
        Text(value, style = MaterialTheme.typography.titleMedium, color = MaqamColors.InkLight)
    }
}

@Composable
fun FavoritesCompareScreen(
    lang: String,
    allUnits: List<UnitEntity>,
    favorites: Set<String>,
    compareList: Set<String>,
    onToggleFavorite: (String) -> Unit,
    onToggleCompare: (String) -> Unit,
    onClearCompare: () -> Unit,
    onOpenUnit: (String) -> Unit
) {
    val saved = allUnits.filter { favorites.contains(it.code) }
    val compared = allUnits.filter { compareList.contains(it.code) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).statusBarsPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(tr(lang, "المفضلة والمقارنة", "SHORTLIST & COMPARE"), style = MaterialTheme.typography.labelSmall)
            Text(tr(lang, "الوحدات المحفوظة (${saved.size})", "Saved Units (${saved.size})"), style = MaterialTheme.typography.headlineMedium)
        }
        if (saved.isEmpty()) {
            item {
                Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                    Text(
                        tr(lang, "لم تحفظ أي وحدة بعد. اضغط على القلب في أي عقار لحفظه محلياً.", "No saved residences yet. Tap the heart icon on any residence to shortlist it."),
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(20.dp)
                    )
                }
            }
        } else {
            items(saved, key = { it.code }) { u ->
                Row(
                    modifier = Modifier.fillMaxWidth().background(MaqamColors.Basalt).border(1.dp, MaqamColors.LineSubtle).clickable { onOpenUnit(u.code) }.padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val fallback = localDrawableForImage(u.heroImage)
                    AsyncImage(
                        model = u.heroImage,
                        placeholder = painterResource(fallback),
                        error = painterResource(fallback),
                        contentDescription = tr(lang, u.titleAr, u.titleEn),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.size(72.dp)
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text("\u2066${u.code}\u2069 · ${tr(lang, u.titleAr, u.titleEn)}", style = MaterialTheme.typography.titleMedium, maxLines = 1)
                        Text("\u2066${formatUsd(u.price)}\u2069", style = MaterialTheme.typography.bodyMedium, color = MaqamColors.Champagne)
                    }
                    IconButton(onClick = { onToggleFavorite(u.code) }) {
                        Icon(Icons.Outlined.Favorite, contentDescription = tr(lang, "إزالة من المفضلة", "Remove favorite"), tint = MaqamColors.Champagne)
                    }
                }
            }
        }

        item {
            Spacer(Modifier.height(10.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text(tr(lang, "مقارنة (${compared.size}/3)", "Comparison (${compared.size}/3)"), style = MaterialTheme.typography.headlineMedium)
                if (compared.isNotEmpty()) {
                    TextButton(onClick = onClearCompare) {
                        Icon(Icons.Outlined.DeleteOutline, contentDescription = null, tint = MaqamColors.Champagne, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(tr(lang, "مسح", "Clear"), color = MaqamColors.Champagne)
                    }
                }
            }
        }

        if (compared.isNotEmpty()) {
            item {
                Row(modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    compared.forEach { u ->
                        Column(
                            modifier = Modifier.width(196.dp).background(MaqamColors.Basalt).border(1.dp, MaqamColors.LineStrong).padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("\u2066${u.code}\u2069", style = MaterialTheme.typography.labelSmall)
                                IconButton(onClick = { onToggleCompare(u.code) }, modifier = Modifier.size(28.dp)) {
                                    Icon(Icons.Outlined.DeleteOutline, contentDescription = tr(lang, "إزالة من المقارنة", "Remove from comparison"), tint = MaqamColors.InkMuted, modifier = Modifier.size(16.dp))
                                }
                            }
                            Text(tr(lang, u.titleAr, u.titleEn), style = MaterialTheme.typography.titleMedium, maxLines = 1)
                            Text("\u2066${formatUsd(u.price)}\u2069", style = MaterialTheme.typography.titleMedium, color = MaqamColors.Champagne)
                            Text("${tr(lang, "الحالة:", "Status:")} ${statusLabel(lang, u.status)}", style = MaterialTheme.typography.bodyMedium)
                            Text("${tr(lang, "الداخلية:", "Area:")} ${u.areaSqm} ${if (lang == "ar") "م²" else "m²"}", style = MaterialTheme.typography.bodyMedium)
                            Text("${tr(lang, "التراس:", "Terrace:")} ${u.terraceSqm} ${if (lang == "ar") "م²" else "m²"}", style = MaterialTheme.typography.bodyMedium)
                            Text(if (lang == "ar") "${u.bedrooms} غرف · ${u.bathrooms} حمامات" else "${u.bedrooms} BR · ${u.bathrooms} BA", style = MaterialTheme.typography.bodyMedium)
                            Text(tr(lang, u.orientationAr, u.orientationEn), style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }
}

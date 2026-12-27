package run.cloud.maqama.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import run.cloud.maqama.app.BuildConfig
import run.cloud.maqama.app.data.local.AppPrefsState
import run.cloud.maqama.app.data.local.NotificationEntity
import run.cloud.maqama.app.data.local.PendingRequestEntity
import run.cloud.maqama.app.data.remote.InquiryRequestDto
import run.cloud.maqama.app.data.remote.ReleaseManifestDto
import run.cloud.maqama.app.data.remote.TourRequestDto
import run.cloud.maqama.app.data.repository.SubmitOutcome
import run.cloud.maqama.app.ui.components.formatUsd
import run.cloud.maqama.app.ui.components.openExternal
import run.cloud.maqama.app.ui.components.tr
import run.cloud.maqama.app.ui.theme.MaqamColors
import kotlin.math.pow

@Composable
fun BookTourScreen(
    lang: String,
    preselectedUnit: String = "",
    onBack: () -> Unit,
    onSubmit: (TourRequestDto, (SubmitOutcome) -> Unit) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var tourType by remember { mutableStateOf("private") }
    var date by remember { mutableStateOf("2027-01-20") }
    var time by remember { mutableStateOf("16:30") }
    var unitCode by remember { mutableStateOf(preselectedUnit) }
    var notes by remember { mutableStateOf("") }
    var statusMsg by remember { mutableStateOf<String?>(null) }
    var statusIsError by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).statusBarsPadding().navigationBarsPadding().imePadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, tint = MaqamColors.InkLight) }
                Text(tr(lang, "حجز جولة خاصة", "Book a Private Tour"), style = MaterialTheme.typography.headlineMedium)
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                listOf("private" to tr(lang, "جولة خاصة", "Private"), "virtual" to tr(lang, "افتراضية", "Virtual"), "architectural" to tr(lang, "معمارية", "Architectural")).forEach { (k, lbl) ->
                    FilterChip(selected = tourType == k, onClick = { tourType = k }, label = { Text(lbl) })
                }
            }
        }
        item { OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text(tr(lang, "الاسم الكامل", "Full Name")) }, modifier = Modifier.fillMaxWidth()) }
        item { OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text(tr(lang, "البريد الإلكتروني", "Email")) }, modifier = Modifier.fillMaxWidth()) }
        item { OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text(tr(lang, "رقم الهاتف / واتساب", "Phone / WhatsApp")) }, modifier = Modifier.fillMaxWidth()) }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(value = date, onValueChange = { date = it }, label = { Text(tr(lang, "التاريخ (YYYY-MM-DD)", "Date")) }, modifier = Modifier.weight(1f))
                OutlinedTextField(value = time, onValueChange = { time = it }, label = { Text(tr(lang, "الوقت", "Time")) }, modifier = Modifier.weight(1f))
            }
        }
        item { OutlinedTextField(value = unitCode, onValueChange = { unitCode = it }, label = { Text(tr(lang, "رمز الوحدة (اختياري)", "Unit Code (optional)")) }, modifier = Modifier.fillMaxWidth()) }
        item { OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text(tr(lang, "ملاحظات", "Notes")) }, minLines = 2, modifier = Modifier.fillMaxWidth()) }
        if (statusMsg != null) {
            item {
                Text(
                    statusMsg!!,
                    style = MaterialTheme.typography.bodyMedium,
                    color = if (statusIsError) MaqamColors.ErrorTone else MaqamColors.StatusAvailable
                )
            }
        }
        item {
            Button(
                onClick = {
                    val dateOk = Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(date.trim())
                    if (name.trim().length < 2 || !email.contains("@") || phone.trim().length < 5 || !dateOk) {
                        statusIsError = true
                        statusMsg = tr(lang, "يرجى التأكد من الاسم والبريد والهاتف وصيغة التاريخ YYYY-MM-DD.", "Please verify name, email, phone, and YYYY-MM-DD date format.")
                        return@Button
                    }
                    busy = true
                    onSubmit(
                        TourRequestDto(name.trim(), email.trim(), phone.trim(), tourType, date.trim(), time.trim(), "", unitCode.trim(), notes.trim())
                    ) { out ->
                        busy = false
                        statusIsError = out is SubmitOutcome.Failed || out is SubmitOutcome.NeedsCorrection
                        statusMsg = when (out) {
                            is SubmitOutcome.Received -> {
                                notes = ""
                                tr(lang, "استلم الخادم طلب الجولة برقم #${out.serverId} (قيد المراجعة — ليس موعداً مؤكداً بعد).", "Tour request #${out.serverId} received (pending review — awaiting confirmation).")
                            }
                            is SubmitOutcome.QueuedOffline -> {
                                notes = ""
                                tr(lang, "تم حفظ طلب الجولة محلياً وسيُزامَن تلقائياً عند عودة الاتصال.", "Tour request saved offline — will sync automatically on reconnect.")
                            }
                            is SubmitOutcome.NeedsCorrection -> tr(lang, out.messageAr, out.messageEn)
                            SubmitOutcome.DuplicatePrevented -> tr(lang, "جاري إرسال نفس الطلب بالفعل.", "This booking request is already being sent.")
                            is SubmitOutcome.Failed -> tr(lang, out.messageAr, out.messageEn)
                        }
                    }
                },
                enabled = !busy,
                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text(if (busy) tr(lang, "جاري التأكيد...", "Submitting...") else tr(lang, "تأكيد طلب الجولة", "Confirm Tour Request"), fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
fun InvestmentCalculatorScreen(lang: String, onBack: () -> Unit) {
    var priceM by remember { mutableFloatStateOf(4.85f) } // millions USD
    var downPct by remember { mutableFloatStateOf(20f) }
    var years by remember { mutableFloatStateOf(5f) }
    var annualRate by remember { mutableFloatStateOf(4.5f) }

    val price = (priceM * 1_000_000).toLong()
    val downPayment = (price * (downPct / 100.0)).toLong()
    val principal = (price - downPayment).toDouble()
    val months = (years * 12).toInt().coerceAtLeast(1)
    val monthlyRate = (annualRate / 100.0) / 12.0
    val monthly = if (monthlyRate == 0.0) principal / months
    else principal * monthlyRate / (1 - (1 + monthlyRate).pow(-months))

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).statusBarsPadding().navigationBarsPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, tint = MaqamColors.InkLight) }
                Text(tr(lang, "حاسبة الاستثمار التوضيحية", "Illustrative Calculator"), style = MaterialTheme.typography.headlineMedium)
            }
        }
        item {
            Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.Bronze), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(tr(lang, "القسط الشهري التقديري", "Estimated Monthly Payment"), style = MaterialTheme.typography.labelSmall)
                    Text(formatUsd(monthly.toLong()), style = MaterialTheme.typography.displayLarge, color = MaqamColors.Champagne)
                    Text("${tr(lang, "الدفعة المقدمة:", "Down payment:")} ${formatUsd(downPayment)}", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        item {
            CalcSlider(tr(lang, "السعر التصوري: ${formatUsd(price)}", "Price: ${formatUsd(price)}"), priceM, 1.5f..12f) { priceM = it }
            CalcSlider(tr(lang, "الدفعة المقدمة: ${downPct.toInt()}%", "Down payment: ${downPct.toInt()}%"), downPct, 10f..60f) { downPct = it }
            CalcSlider(tr(lang, "مدة السداد: ${years.toInt()} سنوات", "Term: ${years.toInt()} years"), years, 2f..20f) { years = it }
            CalcSlider(tr(lang, "معدل افتراضي سنوي: ${"%.1f".format(annualRate)}%", "Assumed rate: ${"%.1f".format(annualRate)}%"), annualRate, 0f..10f) { annualRate = it }
        }
        item {
            Text(
                tr(lang, "تنويه: أرقام حسابية توضيحية فقط ولا تمثل عرضاً مالياً أو عوائد استثمارية مضمونة.", "Notice: Illustrative calculations only, not financial advice or guaranteed returns."),
                style = MaterialTheme.typography.bodyMedium
            )
        }
    }
}

@Composable
private fun CalcSlider(label: String, value: Float, range: ClosedFloatingPointRange<Float>, onChange: (Float) -> Unit) {
    Column(modifier = Modifier.padding(vertical = 4.dp)) {
        Text(label, style = MaterialTheme.typography.titleMedium)
        Slider(value = value, onValueChange = onChange, valueRange = range, colors = SliderDefaults.colors(thumbColor = MaqamColors.Bronze, activeTrackColor = MaqamColors.Bronze))
    }
}

@Composable
fun NotificationsScreen(
    lang: String,
    notifications: List<NotificationEntity>,
    pendingRequests: List<PendingRequestEntity>,
    onMarkRead: () -> Unit,
    onBack: () -> Unit
) {
    LaunchedEffect(Unit) { onMarkRead() }
    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).statusBarsPadding().navigationBarsPadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = null, tint = MaqamColors.InkLight) }
                Text(tr(lang, "الإشعارات وحالة المزامنة", "Notifications & Sync"), style = MaterialTheme.typography.headlineMedium)
            }
        }
        if (pendingRequests.isNotEmpty()) {
            item { Text(tr(lang, "الطلبات المحفوظة", "Request Queue"), style = MaterialTheme.typography.labelSmall) }
            items(pendingRequests, key = { it.localId }) { req ->
                Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                    Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(tr(lang, req.summaryAr, req.summaryEn), style = MaterialTheme.typography.bodyLarge)
                            if (req.lastError.isNotBlank()) {
                                Text(req.lastError, style = MaterialTheme.typography.labelSmall, color = MaqamColors.ErrorTone)
                            }
                        }
                        val (statusText, statusColor) = when (req.status) {
                            "received", "synced" -> tr(lang, "تم الاستلام", "RECEIVED") to MaqamColors.StatusAvailable
                            "confirmed" -> tr(lang, "مؤكد", "CONFIRMED") to MaqamColors.StatusAvailable
                            "sending" -> tr(lang, "جارٍ الإرسال", "SENDING") to MaqamColors.Champagne
                            "needs_correction", "failed" -> tr(lang, "يحتاج تصحيحاً", "NEEDS FIX") to MaqamColors.ErrorTone
                            else -> tr(lang, "محفوظ محلياً", "SAVED LOCAL") to MaqamColors.StatusReserved
                        }
                        Text(statusText, style = MaterialTheme.typography.labelSmall, color = statusColor)
                    }
                }
            }
        }
        items(notifications, key = { it.id }) { n ->
            Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(tr(lang, n.titleAr, n.titleEn), style = MaterialTheme.typography.titleMedium)
                    Text(tr(lang, n.bodyAr, n.bodyEn), style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}

@Composable
fun SettingsAndMoreScreen(
    lang: String,
    prefs: AppPrefsState,
    latestRelease: ReleaseManifestDto?,
    onToggleLang: () -> Unit,
    onSetReduceMotion: (Boolean) -> Unit,
    onCheckUpdates: () -> Unit,
    onOpenCalculator: () -> Unit,
    onOpenVirtualTour: () -> Unit,
    onOpenBookTour: () -> Unit,
    onSubmitInquiry: (InquiryRequestDto, (SubmitOutcome) -> Unit) -> Unit
) {
    val context = LocalContext.current
    var cName by remember { mutableStateOf("") }
    var cEmail by remember { mutableStateOf("") }
    var cMsg by remember { mutableStateOf("") }
    var cStatus by remember { mutableStateOf<String?>(null) }
    var cIsError by remember { mutableStateOf(false) }
    var cBusy by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(MaqamColors.Obsidian).statusBarsPadding().imePadding(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(tr(lang, "الإعدادات والمزيد", "SETTINGS & MORE"), style = MaterialTheme.typography.labelSmall, color = MaqamColors.Bronze)
            Text(tr(lang, "مَقَام V${BuildConfig.VERSION_NAME}", "MAQAM V${BuildConfig.VERSION_NAME}"), style = MaterialTheme.typography.headlineLarge, color = MaqamColors.InkLight)
            Text(tr(lang, "محرك عرض ثلاثي الأبعاد · نموذج معماري مخصص · خطوط عربية فاخرة", "Google Filament PBR · Blender GLB · OFL Luxury Fonts"), style = MaterialTheme.typography.bodyMedium, color = MaqamColors.InkMuted)
        }

        // Quick tools
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(onClick = onOpenCalculator, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) { Text(tr(lang, "الحاسبة", "Calculator"), color = MaqamColors.Champagne) }
                OutlinedButton(onClick = onOpenVirtualTour, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) { Text(tr(lang, "الجولة", "Tour"), color = MaqamColors.Champagne) }
                OutlinedButton(onClick = onOpenBookTour, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) { Text(tr(lang, "حجز", "Book"), color = MaqamColors.Champagne) }
            }
        }

        // Preferences
        item {
            Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(tr(lang, "اللغة (عربي / English)", "Language (AR / EN)"), style = MaterialTheme.typography.titleMedium)
                        OutlinedButton(onClick = onToggleLang, shape = RoundedCornerShape(2.dp)) { Text(if (lang == "ar") "English" else "العربية", color = MaqamColors.Champagne) }
                    }
                    HorizontalDivider(color = MaqamColors.LineSubtle)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(tr(lang, "تقليل الحركة (حفظ البطارية)", "Reduce Motion (Battery Saver)"), style = MaterialTheme.typography.titleMedium)
                            Text(tr(lang, "يُفضّل الصورة الجوية الثابتة بدلاً من المجسم.", "Uses aerial photo fallback in Masterplan."), style = MaterialTheme.typography.bodyMedium)
                        }
                        Switch(checked = prefs.reduceMotion, onCheckedChange = onSetReduceMotion)
                    }
                }
            }
        }

        // Direct Contact Links
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = { openExternal(context, BuildConfig.WHATSAPP_URL) },
                    colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                    shape = RoundedCornerShape(2.dp),
                    modifier = Modifier.weight(1f)
                ) { Text("WhatsApp") }
                OutlinedButton(
                    onClick = { openExternal(context, BuildConfig.INSTAGRAM_URL) },
                    shape = RoundedCornerShape(2.dp),
                    modifier = Modifier.weight(1f)
                ) { Text("\u2066@u0ttl\u2069", color = MaqamColors.Champagne) }
            }
        }

        // Quick Contact Form
        item {
            Text(tr(lang, "تواصل معنا", "Contact Us"), style = MaterialTheme.typography.titleLarge)
            OutlinedTextField(value = cName, onValueChange = { cName = it }, label = { Text(tr(lang, "الاسم", "Name")) }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = cEmail, onValueChange = { cEmail = it }, label = { Text(tr(lang, "البريد الإلكتروني", "Email")) }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = cMsg, onValueChange = { cMsg = it }, label = { Text(tr(lang, "رسالتك", "Message")) }, minLines = 2, modifier = Modifier.fillMaxWidth())
            if (cStatus != null) {
                Text(
                    cStatus!!,
                    style = MaterialTheme.typography.bodyMedium,
                    color = if (cIsError) MaqamColors.ErrorTone else MaqamColors.StatusAvailable
                )
            }
            Button(
                onClick = {
                    if (cName.trim().length < 2 || !cEmail.contains("@") || cMsg.trim().length < 8) {
                        cIsError = true
                        cStatus = tr(lang, "يرجى إكمال الحقول المطلوبة.", "Please complete all fields (8+ char message).")
                        return@Button
                    }
                    cBusy = true
                    onSubmitInquiry(InquiryRequestDto(cName.trim(), cEmail.trim(), message = cMsg.trim())) { out ->
                        cBusy = false
                        cIsError = out is SubmitOutcome.Failed || out is SubmitOutcome.NeedsCorrection
                        cStatus = when (out) {
                            is SubmitOutcome.Received -> {
                                cName = ""; cEmail = ""; cMsg = ""
                                tr(lang, "استلم الخادم رسالتك (#${out.serverId}، قيد المراجعة).", "Server received your message (#${out.serverId}, pending review).")
                            }
                            is SubmitOutcome.QueuedOffline -> {
                                cName = ""; cEmail = ""; cMsg = ""
                                tr(lang, "حُفظ للإرسال عند عودة الاتصال.", "Queued offline for sync.")
                            }
                            is SubmitOutcome.NeedsCorrection -> tr(lang, out.messageAr, out.messageEn)
                            SubmitOutcome.DuplicatePrevented -> tr(lang, "جاري إرسال نفس الرسالة.", "Already in flight.")
                            is SubmitOutcome.Failed -> tr(lang, out.messageAr, out.messageEn)
                        }
                    }
                },
                enabled = !cBusy,
                colors = ButtonDefaults.buttonColors(containerColor = MaqamColors.Bronze, contentColor = MaqamColors.Obsidian),
                shape = RoundedCornerShape(2.dp),
                modifier = Modifier.fillMaxWidth()
            ) { Text(if (cBusy) tr(lang, "جاري الإرسال...", "Sending...") else tr(lang, "إرسال الرسالة", "Send Message")) }
        }

        // App Info, Privacy, Updates & Admin Safe External Browser
        item {
            Surface(color = MaqamColors.Basalt, border = BorderStroke(1.dp, MaqamColors.LineSubtle), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(tr(lang, "معلومات التطبيق والأمان", "App Info & Security"), style = MaterialTheme.typography.titleMedium)
                    Text("Package: ${BuildConfig.APPLICATION_ID} · v${BuildConfig.VERSION_NAME}-beta (${BuildConfig.VERSION_CODE})", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        tr(lang, "آخر إصدار على الخادم: ${latestRelease?.versionName ?: "—"} · التشفير المحلي: AndroidKeyStore AES-256-GCM", "Latest server release: ${latestRelease?.versionName ?: "—"} · Local keystore: AndroidKeyStore AES-256-GCM"),
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Text(
                        tr(lang, "تنويه ترحيل Capacitor V4.2: عند الترقية من نسخة WebView، لا تُنقل بيانات Chromium localStorage تلقائياً إلى Jetpack DataStore؛ يُرجى إعادة حفظ المفضلة أو مراجعتها عبر الموقع.", "Capacitor V4.2 migration note: WebView localStorage is NOT auto-migrated to Jetpack DataStore; re-save preferred units or review them on the live site."),
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        OutlinedButton(onClick = onCheckUpdates, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) {
                            Text(tr(lang, "تحقق من التحديث", "Check Updates"), color = MaqamColors.Champagne)
                        }
                        OutlinedButton(onClick = { openExternal(context, "${BuildConfig.APP_SITE_URL}/privacy") }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(2.dp)) {
                            Text(tr(lang, "الخصوصية", "Privacy"), color = MaqamColors.InkLight)
                        }
                    }
                    OutlinedButton(onClick = { openExternal(context, "${BuildConfig.APP_SITE_URL}/admin") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(2.dp)) {
                        Text(tr(lang, "فتح لوحة الإدارة في المتصفح الآمن", "Open Admin Console in Secure Browser"), color = MaqamColors.Champagne)
                    }
                    OutlinedButton(onClick = { openExternal(context, "${BuildConfig.APP_SITE_URL}/download") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(2.dp)) {
                        Text(tr(lang, "مركز التحميل (maqama.cloud.run/download)", "Download Center"), color = MaqamColors.InkLight)
                    }
                }
            }
        }
    }
}

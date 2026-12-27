package run.cloud.maqama.app.ui.components

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.WifiOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import run.cloud.maqama.app.ui.theme.MaqamColors
import java.text.NumberFormat
import java.util.Locale

fun tr(lang: String, ar: String, en: String): String = if (lang == "ar") ar else en

fun formatUsd(amount: Long): String {
    val fmt = NumberFormat.getCurrencyInstance(Locale.US).apply {
        maximumFractionDigits = 0
    }
    return fmt.format(amount)
}

fun statusLabel(lang: String, status: String): String = when (status) {
    "available" -> tr(lang, "متاحة", "Available")
    "reserved" -> tr(lang, "محجوزة", "Reserved")
    "sold" -> tr(lang, "مباعة", "Sold")
    else -> status
}

fun statusColor(status: String): Color = when (status) {
    "available" -> MaqamColors.StatusAvailable
    "reserved" -> MaqamColors.StatusReserved
    else -> MaqamColors.StatusSold
}

fun unitTypeLabel(lang: String, type: String): String = when (type) {
    "villa" -> tr(lang, "فيلا", "Villa")
    "penthouse" -> tr(lang, "بنتهاوس", "Penthouse")
    else -> tr(lang, "مسكن متدرج", "Residence")
}

fun shareText(context: Context, title: String, text: String) {
    val intent = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_SUBJECT, title)
        putExtra(Intent.EXTRA_TEXT, text)
    }
    context.startActivity(Intent.createChooser(intent, title))
}

fun openExternal(context: Context, url: String) {
    runCatching {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    }
}

@Composable
fun MaqamBrandMark(size: Dp = 28.dp) {
    Canvas(modifier = Modifier.size(size)) {
        val u = this.size.width / 64f
        drawRect(
            color = MaqamColors.Bronze.copy(alpha = 0.42f),
            topLeft = Offset(6f * u, 6f * u),
            size = Size(52f * u, 52f * u),
            style = Stroke(width = 1.6f * u)
        )
        val sw = 3f * u
        drawLine(MaqamColors.Bronze, Offset(12f * u, 48f * u), Offset(52f * u, 48f * u), strokeWidth = sw)
        drawLine(MaqamColors.Bronze, Offset(16f * u, 36f * u), Offset(48f * u, 36f * u), strokeWidth = sw)
        drawLine(MaqamColors.Bronze, Offset(22f * u, 24f * u), Offset(42f * u, 24f * u), strokeWidth = sw)
        drawLine(MaqamColors.Bronze, Offset(32f * u, 10f * u), Offset(32f * u, 48f * u), strokeWidth = sw)
    }
}

@Composable
fun StatusPill(lang: String, status: String) {
    val col = statusColor(status)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(2.dp))
            .background(col.copy(alpha = 0.14f))
            .border(BorderStroke(1.dp, col.copy(alpha = 0.45f)), RoundedCornerShape(2.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp)
    ) {
        Box(
            modifier = Modifier
                .size(6.dp)
                .clip(CircleShape)
                .background(col)
        )
        Text(text = statusLabel(lang, status), style = MaterialTheme.typography.labelSmall, color = col)
    }
}

@Composable
fun OfflineBanner(visible: Boolean, lang: String) {
    AnimatedVisibility(visible = visible) {
        Surface(
            color = Color(0xFF261A10),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(BorderStroke(0.5.dp, MaqamColors.Bronze.copy(alpha = 0.55f)))
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.WifiOff,
                    contentDescription = null,
                    tint = MaqamColors.Champagne,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = tr(
                        lang,
                        "وضع عدم الاتصال — يتم عرض البيانات المحفوظة، وستُرسل الطلبات عند عودة الشبكة.",
                        "Offline mode — showing cached data. Queued requests sync automatically on reconnect."
                    ),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaqamColors.Champagne
                )
            }
        }
    }
}

@Composable
fun SkeletonBlock(height: Dp = 180.dp, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .clip(RoundedCornerShape(2.dp))
            .background(MaqamColors.BasaltRaised)
            .border(1.dp, MaqamColors.LineSubtle, RoundedCornerShape(2.dp))
    )
}

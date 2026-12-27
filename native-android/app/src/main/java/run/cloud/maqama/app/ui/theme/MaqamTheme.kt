package run.cloud.maqama.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.sp

object MaqamColors {
    val Obsidian = Color(0xFF0E0E0D)
    val Basalt = Color(0xFF161513)
    val BasaltRaised = Color(0xFF1E1C19)
    val LineSubtle = Color(0xFF2B2823)
    val LineStrong = Color(0xFF403A31)
    val Bronze = Color(0xFFB8935A)
    val Champagne = Color(0xFFD8BC8E)
    val InkLight = Color(0xFFF3EFE8)
    val InkMuted = Color(0xFFAFA79A)
    val StatusAvailable = Color(0xFF6DA67A)
    val StatusReserved = Color(0xFFD8A85E)
    val StatusSold = Color(0xFF9C726B)
    val ErrorTone = Color(0xFFD17A6D)
}

private val MaqamDarkScheme = darkColorScheme(
    primary = MaqamColors.Bronze,
    onPrimary = MaqamColors.Obsidian,
    secondary = MaqamColors.Champagne,
    onSecondary = MaqamColors.Obsidian,
    background = MaqamColors.Obsidian,
    onBackground = MaqamColors.InkLight,
    surface = MaqamColors.Basalt,
    onSurface = MaqamColors.InkLight,
    surfaceVariant = MaqamColors.BasaltRaised,
    onSurfaceVariant = MaqamColors.InkMuted,
    outline = MaqamColors.LineStrong,
    outlineVariant = MaqamColors.LineSubtle,
    error = MaqamColors.ErrorTone
)

private val MaqamTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Normal,
        fontSize = 36.sp,
        lineHeight = 44.sp,
        color = MaqamColors.InkLight
    ),
    headlineLarge = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Normal,
        fontSize = 28.sp,
        lineHeight = 36.sp,
        color = MaqamColors.InkLight
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.Serif,
        fontWeight = FontWeight.Medium,
        fontSize = 22.sp,
        lineHeight = 30.sp,
        color = MaqamColors.InkLight
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 26.sp,
        color = MaqamColors.InkLight
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 15.sp,
        lineHeight = 22.sp,
        color = MaqamColors.InkLight
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 24.sp,
        color = MaqamColors.InkLight
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.5.sp,
        lineHeight = 21.sp,
        color = MaqamColors.InkMuted
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 13.sp,
        lineHeight = 18.sp,
        color = MaqamColors.InkLight
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.6.sp,
        color = MaqamColors.Bronze
    )
)

@Composable
fun MaqamTheme(
    language: String = "ar",
    content: @Composable () -> Unit
) {
    val direction = if (language == "ar") LayoutDirection.Rtl else LayoutDirection.Ltr
    CompositionLocalProvider(LocalLayoutDirection provides direction) {
        MaterialTheme(
            colorScheme = MaqamDarkScheme,
            typography = MaqamTypography,
            content = content
        )
    }
}

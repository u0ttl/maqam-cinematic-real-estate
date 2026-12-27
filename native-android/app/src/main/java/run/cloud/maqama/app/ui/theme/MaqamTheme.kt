package run.cloud.maqama.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.sp
import run.cloud.maqama.app.R

object MaqamColors {
    val Obsidian = Color(0xFF0C0C0B)
    val Basalt = Color(0xFF151412)
    val BasaltRaised = Color(0xFF1D1B18)
    val BasaltHigh = Color(0xFF26231F)
    val LineSubtle = Color(0xFF2A2621)
    val LineStrong = Color(0xFF423B31)
    val Bronze = Color(0xFFC29B5F)
    val BronzeDeep = Color(0xFF9F7C46)
    val Champagne = Color(0xFFE0C697)
    val InkLight = Color(0xFFF5F1EA)
    val InkMuted = Color(0xFFB5AC9E)
    val InkSubtle = Color(0xFF8C8477)
    val StatusAvailable = Color(0xFF72AF7F)
    val StatusReserved = Color(0xFFDDA959)
    val StatusSold = Color(0xFFB07B74)
    val ErrorTone = Color(0xFFDA8073)
}

val AmiriFamily = FontFamily(
    Font(R.font.amiri_regular, FontWeight.Normal),
    Font(R.font.amiri_regular, FontWeight.Medium),
    Font(R.font.amiri_bold, FontWeight.SemiBold),
    Font(R.font.amiri_bold, FontWeight.Bold)
)

val IbmPlexArabicFamily = FontFamily(
    Font(R.font.ibm_plex_arabic_regular, FontWeight.Normal),
    Font(R.font.ibm_plex_arabic_medium, FontWeight.Medium),
    Font(R.font.ibm_plex_arabic_semibold, FontWeight.SemiBold),
    Font(R.font.ibm_plex_arabic_bold, FontWeight.Bold)
)

val CormorantFamily = FontFamily(
    Font(R.font.cormorant_garamond_regular, FontWeight.Normal),
    Font(R.font.cormorant_garamond_regular, FontWeight.Medium),
    Font(R.font.cormorant_garamond_regular, FontWeight.SemiBold)
)

val PlusJakartaFamily = FontFamily(
    Font(R.font.plus_jakarta_sans, FontWeight.Normal),
    Font(R.font.plus_jakarta_sans, FontWeight.Medium),
    Font(R.font.plus_jakarta_sans, FontWeight.SemiBold),
    Font(R.font.plus_jakarta_sans, FontWeight.Bold)
)

private val MaqamDarkScheme = darkColorScheme(
    primary = MaqamColors.Bronze,
    onPrimary = MaqamColors.Obsidian,
    primaryContainer = Color(0xFF33281A),
    onPrimaryContainer = MaqamColors.Champagne,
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
    error = MaqamColors.ErrorTone,
    onError = MaqamColors.Obsidian
)

/**
 * IMPORTANT: No hardcoded `color` values on TextStyle entries!
 * Material 3 LocalContentColor governs text color so Bronze buttons reliably
 * display dark Obsidian (#0C0C0B) text (WCAG AAA contrast ~7.4:1).
 */
private fun buildMaqamTypography(language: String): Typography {
    val display = if (language == "ar") AmiriFamily else CormorantFamily
    val sans = if (language == "ar") IbmPlexArabicFamily else PlusJakartaFamily
    val displaySizeBoost = if (language == "ar") 0f else 2f

    return Typography(
        displayLarge = TextStyle(
            fontFamily = display,
            fontWeight = FontWeight.Normal,
            fontSize = (36f + displaySizeBoost).sp,
            lineHeight = (46f + displaySizeBoost).sp,
            letterSpacing = if (language == "ar") 0.sp else (-0.4).sp
        ),
        headlineLarge = TextStyle(
            fontFamily = display,
            fontWeight = FontWeight.Normal,
            fontSize = (29f + displaySizeBoost).sp,
            lineHeight = (39f + displaySizeBoost).sp
        ),
        headlineMedium = TextStyle(
            fontFamily = display,
            fontWeight = FontWeight.Bold,
            fontSize = (23f + displaySizeBoost).sp,
            lineHeight = (32f + displaySizeBoost).sp
        ),
        titleLarge = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.SemiBold,
            fontSize = 18.sp,
            lineHeight = 26.sp
        ),
        titleMedium = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.Medium,
            fontSize = 15.sp,
            lineHeight = 22.sp
        ),
        bodyLarge = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.Normal,
            fontSize = 15.sp,
            lineHeight = 24.sp
        ),
        bodyMedium = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.Normal,
            fontSize = 13.5.sp,
            lineHeight = 21.sp
        ),
        labelLarge = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.SemiBold,
            fontSize = 14.sp,
            lineHeight = 20.sp
        ),
        labelSmall = TextStyle(
            fontFamily = sans,
            fontWeight = FontWeight.Medium,
            fontSize = 11.5.sp,
            lineHeight = 15.sp,
            letterSpacing = if (language == "ar") 0.sp else 0.7.sp
        )
    )
}

@Composable
fun MaqamTheme(
    language: String = "ar",
    content: @Composable () -> Unit
) {
    val direction = if (language == "ar") LayoutDirection.Rtl else LayoutDirection.Ltr
    val typography = buildMaqamTypography(language)
    CompositionLocalProvider(LocalLayoutDirection provides direction) {
        MaterialTheme(
            colorScheme = MaqamDarkScheme,
            typography = typography,
            content = content
        )
    }
}

/**
 * Maps API/web media paths (e.g. `/images/int-spa-bathroom.webp` or full URLs)
 * to their matching full-resolution bundled drawable for instant offline rendering.
 */
fun localDrawableForImage(path: String?): Int {
    val key = path?.lowercase().orEmpty()
    return when {
        "hero-golden-hour" in key -> R.drawable.hero_golden_hour
        "hero-dawn-aerial" in key -> R.drawable.hero_dawn_aerial
        "hero-twilight-blue" in key -> R.drawable.hero_twilight_blue
        "ext-light-terraces" in key -> R.drawable.ext_light_terraces
        "ext-panorama-crown" in key -> R.drawable.ext_panorama_crown
        "ext-entrance-approach" in key -> R.drawable.ext_entrance_approach
        "ext-pool-noon" in key -> R.drawable.ext_pool_noon
        "ext-night-sanctuary" in key -> R.drawable.ext_night_sanctuary
        "ext-cliff-profile" in key -> R.drawable.ext_cliff_profile
        "int-living-gallery" in key -> R.drawable.int_living_gallery
        "int-kitchen-dining" in key -> R.drawable.int_kitchen_dining
        "int-master-suite" in key -> R.drawable.int_master_suite
        "int-spa-bathroom" in key -> R.drawable.int_spa_bathroom
        "amenity-infinity-pool" in key -> R.drawable.amenity_infinity_pool
        "mat-travertine" in key -> R.drawable.mat_travertine_detail
        "mat-basalt" in key -> R.drawable.mat_basalt_water
        "mat-bronze" in key -> R.drawable.mat_bronze_louvers
        "mat-smoked-oak" in key || "mat-oak" in key -> R.drawable.mat_smoked_oak
        else -> R.drawable.hero_golden_hour
    }
}


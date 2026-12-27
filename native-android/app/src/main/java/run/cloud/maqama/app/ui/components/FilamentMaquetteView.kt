package run.cloud.maqama.app.ui.components

import android.annotation.SuppressLint
import android.content.Context
import android.view.Choreographer
import android.view.MotionEvent
import android.view.TextureView
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.google.android.filament.Colors
import com.google.android.filament.IndirectLight
import com.google.android.filament.LightManager
import com.google.android.filament.MaterialInstance
import com.google.android.filament.Skybox
import com.google.android.filament.utils.ModelViewer
import com.google.android.filament.utils.Utils
import java.nio.ByteBuffer
import kotlin.math.cos
import kotlin.math.sin

private object FilamentBootstrap {
    @Volatile
    private var initialized = false

    fun ensureInit() {
        if (!initialized) {
            synchronized(this) {
                if (!initialized) {
                    Utils.init()
                    initialized = true
                }
            }
        }
    }
}

private data class LightPreset(
    val sunColor: Triple<Float, Float, Float>,
    val sunIntensity: Float,
    val sunDir: Triple<Float, Float, Float>,
    val iblIntensity: Float,
    val iblBands: FloatArray,
    val skyColor: FloatArray,
    val emissiveBoost: Float
)

private fun presetForMode(mode: Int): LightPreset = when (mode) {
    // 0: Dawn (الفجر)
    0 -> LightPreset(
        sunColor = Triple(1.0f, 0.78f, 0.68f),
        sunIntensity = 42_000f,
        sunDir = Triple(-0.78f, -0.34f, -0.52f),
        iblIntensity = 22_000f,
        iblBands = floatArrayOf(
            0.55f, 0.56f, 0.70f,
            0.12f, 0.10f, 0.16f,
            -0.08f, -0.04f, 0.04f,
            0.05f, 0.04f, 0.02f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.24f, 0.23f, 0.31f, 1f),
        emissiveBoost = 1.6f
    )
    // 1: Noon (الظهيرة)
    1 -> LightPreset(
        sunColor = Triple(1.0f, 0.98f, 0.94f),
        sunIntensity = 95_000f,
        sunDir = Triple(-0.32f, -0.88f, -0.35f),
        iblIntensity = 36_000f,
        iblBands = floatArrayOf(
            0.85f, 0.90f, 0.96f,
            0.18f, 0.20f, 0.24f,
            0.0f, 0.0f, 0.0f,
            0.02f, 0.02f, 0.02f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.32f, 0.44f, 0.56f, 1f),
        emissiveBoost = 0.25f
    )
    // 2: Golden Hour (الغروب)
    2 -> LightPreset(
        sunColor = Triple(1.0f, 0.72f, 0.42f),
        sunIntensity = 72_000f,
        sunDir = Triple(-0.84f, -0.26f, -0.48f),
        iblIntensity = 28_000f,
        iblBands = floatArrayOf(
            0.68f, 0.54f, 0.42f,
            0.18f, 0.11f, 0.05f,
            -0.06f, -0.02f, 0.0f,
            0.04f, 0.02f, 0.01f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.28f, 0.20f, 0.15f, 1f),
        emissiveBoost = 2.4f
    )
    // 3: Night (الليل)
    else -> LightPreset(
        sunColor = Triple(0.55f, 0.68f, 0.92f),
        sunIntensity = 18_000f,
        sunDir = Triple(0.45f, -0.70f, -0.55f),
        iblIntensity = 9_500f,
        iblBands = floatArrayOf(
            0.18f, 0.22f, 0.34f,
            0.04f, 0.05f, 0.09f,
            0.0f, 0.0f, 0.0f,
            0.0f, 0.0f, 0.0f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.045f, 0.055f, 0.085f, 1f),
        emissiveBoost = 5.5f
    )
}

private fun readAssetBuffer(context: Context, assetPath: String): ByteBuffer {
    val bytes = context.assets.open(assetPath).use { it.readBytes() }
    val buffer = ByteBuffer.allocateDirect(bytes.size)
    buffer.put(bytes)
    buffer.flip()
    return buffer
}

private class MaqamFilamentController(context: Context, val textureView: TextureView) {
    val modelViewer: ModelViewer
    private var currentIbl: IndirectLight? = null
    private var currentSkybox: Skybox? = null
    private val baseLocalMatrices = mutableMapOf<Int, FloatArray>()
    private val nodeEntities = mutableMapOf<String, Int>()
    private val emissiveMaterials = mutableListOf<MaterialInstance>()
    private var sunEntity: Int = 0
    var loadError: Throwable? = null

    init {
        FilamentBootstrap.ensureInit()
        modelViewer = ModelViewer(textureView)
        // Configure high-craft real-time PBR rendering settings
        modelViewer.view.apply {
            isPostProcessingEnabled = true
            antiAliasing = com.google.android.filament.View.AntiAliasing.FXAA
            dynamicResolutionOptions = dynamicResolutionOptions.apply {
                enabled = true
                homogeneousScaling = true
                quality = com.google.android.filament.View.QualityLevel.MEDIUM
            }
            ambientOcclusionOptions = ambientOcclusionOptions.apply {
                enabled = true
            }
            setShadowingEnabled(true)
            setShadowType(com.google.android.filament.View.ShadowType.PCF)
        }
        modelViewer.renderer.clearOptions = modelViewer.renderer.clearOptions.apply {
            clear = true
            clearColor = floatArrayOf(0.06f, 0.06f, 0.06f, 1f)
        }

        // Add primary directional sunlight with real soft shadows
        sunEntity = modelViewer.light
        runCatching {
            val buffer = readAssetBuffer(context, "models/maqam-estate.glb")
            modelViewer.loadModelGlb(buffer)
            modelViewer.transformToUnitCube()

            val asset = modelViewer.asset
            if (asset != null) {
                val tm = modelViewer.engine.transformManager
                val targetNames = listOf(
                    "cliff_pavilions_f0", "cliff_pavilions_f1", "cliff_pavilions_f2",
                    "light_terraces_f0", "light_terraces_f1",
                    "panorama_crown_f0", "panorama_crown_f1"
                )
                for (name in targetNames) {
                    val entity = asset.getFirstEntityByName(name)
                    if (entity != 0) {
                        nodeEntities[name] = entity
                        val inst = tm.getInstance(entity)
                        if (inst != 0) {
                            val mat = FloatArray(16)
                            tm.getTransform(inst, mat)
                            baseLocalMatrices[entity] = mat
                        }
                    }
                }
                // Gather emissive window & bollard material instances for dynamic night glow
                val entities = asset.entities
                val rm = modelViewer.engine.renderableManager
                for (e in entities) {
                    val ri = rm.getInstance(e)
                    if (ri == 0) continue
                    val count = rm.getPrimitiveCount(ri)
                    for (i in 0 until count) {
                        val mi = rm.getMaterialInstanceAt(ri, i)
                        val mName = mi.name ?: ""
                        if (mName.contains("InteriorGlow", true) || mName.contains("BollardGlow", true)) {
                            emissiveMaterials.add(mi)
                        }
                    }
                }
            }
            applyLighting(2)
            focusCollection("all")
        }.onFailure { loadError = it }
    }

    fun applyLighting(mode: Int) {
        val preset = presetForMode(mode)
        val engine = modelViewer.engine
        val lm = engine.lightManager
        val li = lm.getInstance(sunEntity)
        if (li != 0) {
            lm.setColor(li, preset.sunColor.first, preset.sunColor.second, preset.sunColor.third)
            lm.setIntensity(li, preset.sunIntensity)
            lm.setDirection(li, preset.sunDir.first, preset.sunDir.second, preset.sunDir.third)
            lm.setShadowCaster(li, true)
        } else {
            val sunBuilder = LightManager.Builder(LightManager.Type.DIRECTIONAL)
                .color(preset.sunColor.first, preset.sunColor.second, preset.sunColor.third)
                .intensity(preset.sunIntensity)
                .direction(preset.sunDir.first, preset.sunDir.second, preset.sunDir.third)
                .castShadows(true)
            sunBuilder.build(engine, sunEntity)
        }

        // Update SH-based IBL
        currentIbl?.let { engine.destroyIndirectLight(it) }
        val ibl = IndirectLight.Builder()
            .irradiance(3, preset.iblBands)
            .intensity(preset.iblIntensity)
            .build(engine)
        modelViewer.scene.indirectLight = ibl
        currentIbl = ibl

        // Update Skybox clear tone
        currentSkybox?.let { engine.destroySkybox(it) }
        val sky = Skybox.Builder()
            .color(preset.skyColor[0], preset.skyColor[1], preset.skyColor[2], 1.0f)
            .build(engine)
        modelViewer.scene.skybox = sky
        currentSkybox = sky

        // Boost warm architectural window & bollard glow dynamically at dusk/night
        for (mi in emissiveMaterials) {
            runCatching {
                mi.setParameter(
                    "emissiveFactor",
                    1.0f * preset.emissiveBoost,
                    0.74f * preset.emissiveBoost,
                    0.38f * preset.emissiveBoost
                )
            }
        }
    }

    fun applyExplode(explode: Float) {
        val tm = modelViewer.engine.transformManager
        val liftMap = mapOf(
            "cliff_pavilions_f1" to explode * 3.2f,
            "cliff_pavilions_f2" to explode * 6.4f,
            "light_terraces_f1" to explode * 3.4f,
            "panorama_crown_f1" to explode * 3.8f
        )
        for ((name, dy) in liftMap) {
            val entity = nodeEntities[name] ?: continue
            val base = baseLocalMatrices[entity] ?: continue
            val inst = tm.getInstance(entity)
            if (inst != 0) {
                val updated = base.copyOf()
                updated[13] = base[13] + dy // glTF Y-up translation
                tm.setTransform(inst, updated)
            }
        }
    }

    fun focusCollection(zone: String) {
        val (yawDeg, pitchDeg, dist) = when (zone) {
            "cliff-pavilions" -> Triple(-38f, 22f, 1.35f)
            "light-terraces" -> Triple(6f, 24f, 1.32f)
            "panorama-crown" -> Triple(34f, 26f, 1.28f)
            else -> Triple(-26f, 24f, 1.72f)
        }
        val radY = Math.toRadians(yawDeg.toDouble())
        val radP = Math.toRadians(pitchDeg.toDouble())
        val ex = (dist * cos(radP) * sin(radY)).toFloat()
        val ey = (dist * sin(radP)).toFloat()
        val ez = (dist * cos(radP) * cos(radY)).toFloat()
        modelViewer.camera.lookAt(
            ex.toDouble(), ey.toDouble(), ez.toDouble(),
            0.0, 0.02, 0.0,
            0.0, 1.0, 0.0
        )
    }

    fun destroy() {
        val engine = modelViewer.engine
        currentIbl?.let { engine.destroyIndirectLight(it) }
        currentSkybox?.let { engine.destroySkybox(it) }
        modelViewer.destroyModel()
    }
}

/**
 * Real Google Filament PBR 3D viewer rendering the custom Blender GLB (`assets/models/maqam-estate.glb`).
 * Uses TextureView so Compose controls, borders, and rounded clipping overlay seamlessly.
 */
@SuppressLint("ClickableViewAccessibility")
@Composable
fun FilamentMaquetteView(
    lightMode: Int,
    explode: Float,
    selectedZone: String,
    resetSignal: Int,
    modifier: Modifier = Modifier,
    onFallbackNeeded: () -> Unit = {}
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val controllerHolder = remember { arrayOfNulls<MaqamFilamentController>(1) }

    val frameCallback = remember {
        object : Choreographer.FrameCallback {
            var active = true
            override fun doFrame(frameTimeNanos: Long) {
                if (!active) return
                controllerHolder[0]?.modelViewer?.render(frameTimeNanos)
                Choreographer.getInstance().postFrameCallback(this)
            }
        }
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_RESUME -> {
                    frameCallback.active = true
                    Choreographer.getInstance().postFrameCallback(frameCallback)
                }
                Lifecycle.Event.ON_PAUSE -> {
                    frameCallback.active = false
                    Choreographer.getInstance().removeFrameCallback(frameCallback)
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        Choreographer.getInstance().postFrameCallback(frameCallback)
        onDispose {
            frameCallback.active = false
            Choreographer.getInstance().removeFrameCallback(frameCallback)
            lifecycleOwner.lifecycle.removeObserver(observer)
            controllerHolder[0]?.destroy()
            controllerHolder[0] = null
        }
    }

    LaunchedEffect(lightMode) {
        controllerHolder[0]?.applyLighting(lightMode)
    }
    LaunchedEffect(explode) {
        controllerHolder[0]?.applyExplode(explode)
    }
    LaunchedEffect(selectedZone, resetSignal) {
        controllerHolder[0]?.focusCollection(selectedZone)
    }

    AndroidView(
        factory = { ctx ->
            TextureView(ctx).also { tv ->
                val ctrl = MaqamFilamentController(ctx, tv)
                controllerHolder[0] = ctrl
                if (ctrl.loadError != null) {
                    onFallbackNeeded()
                } else {
                    ctrl.applyLighting(lightMode)
                    ctrl.applyExplode(explode)
                    ctrl.focusCollection(selectedZone)
                }
                tv.setOnTouchListener { v, event ->
                    when (event.actionMasked) {
                        MotionEvent.ACTION_DOWN, MotionEvent.ACTION_MOVE -> v.parent?.requestDisallowInterceptTouchEvent(true)
                        MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> v.parent?.requestDisallowInterceptTouchEvent(false)
                    }
                    ctrl.modelViewer.onTouchEvent(event)
                    true
                }
            }
        },
        modifier = modifier.fillMaxSize()
    )
}

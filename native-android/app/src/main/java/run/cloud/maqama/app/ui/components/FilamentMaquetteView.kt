package run.cloud.maqama.app.ui.components

import android.annotation.SuppressLint
import android.content.Context
import android.util.Log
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
import com.google.android.filament.IndirectLight
import com.google.android.filament.LightManager
import com.google.android.filament.MaterialInstance
import com.google.android.filament.Skybox
import com.google.android.filament.utils.Float3
import com.google.android.filament.utils.Manipulator
import com.google.android.filament.utils.ModelViewer
import com.google.android.filament.utils.Utils
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.cos
import kotlin.math.sin

private const val TAG = "MaqamFilament"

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
        sunColor = Triple(1.0f, 0.84f, 0.74f),
        sunIntensity = 80_000f,
        sunDir = Triple(-0.72f, -0.36f, -0.58f),
        iblIntensity = 52_000f,
        iblBands = floatArrayOf(
            0.82f, 0.82f, 0.96f,
            0.18f, 0.16f, 0.22f,
            -0.06f, -0.03f, 0.04f,
            0.05f, 0.04f, 0.02f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.46f, 0.50f, 0.62f, 1f),
        emissiveBoost = 1.6f
    )
    // 1: Noon (الظهيرة)
    1 -> LightPreset(
        sunColor = Triple(1.0f, 0.98f, 0.95f),
        sunIntensity = 120_000f,
        sunDir = Triple(-0.32f, -0.82f, -0.45f),
        iblIntensity = 62_000f,
        iblBands = floatArrayOf(
            0.98f, 1.00f, 1.04f,
            0.24f, 0.26f, 0.30f,
            0.0f, 0.0f, 0.0f,
            0.02f, 0.02f, 0.02f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.54f, 0.68f, 0.80f, 1f),
        emissiveBoost = 0.25f
    )
    // 2: Golden Hour (الغروب)
    2 -> LightPreset(
        sunColor = Triple(1.0f, 0.82f, 0.56f),
        sunIntensity = 115_000f,
        sunDir = Triple(-0.68f, -0.36f, -0.62f),
        iblIntensity = 58_000f,
        iblBands = floatArrayOf(
            0.92f, 0.82f, 0.72f,
            0.24f, 0.16f, 0.10f,
            -0.06f, -0.02f, 0.0f,
            0.04f, 0.02f, 0.01f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.30f, 0.35f, 0.43f, 1f),
        emissiveBoost = 2.8f
    )
    // 3: Night (الليل)
    else -> LightPreset(
        sunColor = Triple(0.68f, 0.80f, 1.0f),
        sunIntensity = 38_000f,
        sunDir = Triple(0.45f, -0.68f, -0.56f),
        iblIntensity = 26_000f,
        iblBands = floatArrayOf(
            0.32f, 0.38f, 0.54f,
            0.08f, 0.10f, 0.16f,
            0.0f, 0.0f, 0.0f,
            0.0f, 0.0f, 0.0f,
            0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f, 0f
        ),
        skyColor = floatArrayOf(0.06f, 0.09f, 0.16f, 1f),
        emissiveBoost = 6.0f
    )
}

private fun readAssetBuffer(context: Context, assetPath: String): ByteBuffer {
    val bytes = context.assets.open(assetPath).use { it.readBytes() }
    val buffer = ByteBuffer.allocateDirect(bytes.size).order(ByteOrder.nativeOrder())
    buffer.put(bytes)
    buffer.flip()
    return buffer
}

enum class FilamentViewerState {
    LOADING,
    READY,
    FIRST_FRAME,
    FAILED
}

private fun isSoftwareEmulator(): Boolean {
    val fp = android.os.Build.FINGERPRINT.lowercase()
    val hw = android.os.Build.HARDWARE.lowercase()
    val model = android.os.Build.MODEL.lowercase()
    return fp.contains("generic") ||
        fp.contains("emulator") ||
        hw.contains("ranchu") ||
        hw.contains("goldfish") ||
        model.contains("sdk_gphone") ||
        model.contains("emulator")
}

private class MaqamFilamentController(context: Context, val textureView: TextureView) {
    val modelViewer: ModelViewer
    private val manipulator: Manipulator
    private var currentIbl: IndirectLight? = null
    private var currentSkybox: Skybox? = null
    private val baseLocalMatrices = mutableMapOf<Int, FloatArray>()
    private val nodeEntities = mutableMapOf<String, Int>()
    private val emissiveMaterials = mutableListOf<MaterialInstance>()
    private var sunEntity: Int = 0
    val softwareMode: Boolean = isSoftwareEmulator()
    var loadError: Throwable? = null
    var modelLoaded: Boolean = false
    var framesRendered: Int = 0
    var renderErrorLogged: Boolean = false
    var destroyed: Boolean = false

    init {
        FilamentBootstrap.ensureInit()
        manipulator = Manipulator.Builder()
            .targetPosition(0f, 0.02f, 0f)
            .orbitHomePosition(-0.62f, 0.42f, 0.96f)
            .viewport(1080, 1050)
            .orbitSpeed(0.0045f, 0.0045f)
            .zoomSpeed(0.02f)
            .build(Manipulator.Mode.ORBIT)

        modelViewer = ModelViewer(textureView = textureView, manipulator = manipulator)
        modelViewer.view.apply {
            blendMode = com.google.android.filament.View.BlendMode.OPAQUE
            isPostProcessingEnabled = !softwareMode
            antiAliasing = if (softwareMode) com.google.android.filament.View.AntiAliasing.NONE else com.google.android.filament.View.AntiAliasing.FXAA
            ambientOcclusionOptions = ambientOcclusionOptions.apply { enabled = false }
            dynamicResolutionOptions = dynamicResolutionOptions.apply { enabled = false }
            renderQuality = renderQuality.apply {
                hdrColorBuffer = if (softwareMode) com.google.android.filament.View.QualityLevel.LOW else com.google.android.filament.View.QualityLevel.MEDIUM
            }
            setShadowingEnabled(!softwareMode)
            if (!softwareMode) {
                setShadowType(com.google.android.filament.View.ShadowType.PCF)
            }
        }
        modelViewer.renderer.clearOptions = modelViewer.renderer.clearOptions.apply {
            clear = true
            clearColor = floatArrayOf(0.38f, 0.28f, 0.21f, 1f)
        }
        Log.i(TAG, "Controller init softwareMode=$softwareMode texAvailable=${textureView.isAvailable} size=${textureView.width}x${textureView.height}")

        // Reuse ModelViewer's built-in directional sun light entity
        sunEntity = modelViewer.light
        runCatching {
            val buffer = readAssetBuffer(context, "models/maqam-estate.glb")
            modelViewer.loadModelGlb(buffer)
            modelViewer.transformToUnitCube(centerPoint = Float3(0f, 0f, 0f))
            modelLoaded = true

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
                val rm = modelViewer.engine.renderableManager
                for (e in asset.entities) {
                    val ri = rm.getInstance(e)
                    if (ri == 0) continue
                    for (i in 0 until rm.getPrimitiveCount(ri)) {
                        val mi = rm.getMaterialInstanceAt(ri, i)
                        val mName = mi.name ?: ""
                        if (mName.contains("InteriorGlow", true) || mName.contains("BollardGlow", true)) {
                            emissiveMaterials.add(mi)
                        }
                    }
                }
                Log.i(TAG, "Loaded maqam-estate.glb entities=${asset.entities.size}, floorNodes=${nodeEntities.size}, emissive=${emissiveMaterials.size}")
            }
            applyLighting(2)
        }.onFailure {
            loadError = it
            Log.e(TAG, "Failed to load GLB", it)
        }
    }

    fun applyLighting(mode: Int) {
        if (!modelLoaded) return
        val preset = presetForMode(mode)
        val engine = modelViewer.engine
        val lm = engine.lightManager
        val li = lm.getInstance(sunEntity)
        if (li != 0) {
            lm.setColor(li, preset.sunColor.first, preset.sunColor.second, preset.sunColor.third)
            lm.setIntensity(li, preset.sunIntensity)
            lm.setDirection(li, preset.sunDir.first, preset.sunDir.second, preset.sunDir.third)
            lm.setShadowCaster(li, !softwareMode)
        } else {
            LightManager.Builder(LightManager.Type.DIRECTIONAL)
                .color(preset.sunColor.first, preset.sunColor.second, preset.sunColor.third)
                .intensity(preset.sunIntensity)
                .direction(preset.sunDir.first, preset.sunDir.second, preset.sunDir.third)
                .castShadows(!softwareMode)
                .build(engine, sunEntity)
        }

        currentIbl?.let { engine.destroyIndirectLight(it) }
        val ibl = IndirectLight.Builder()
            .irradiance(3, preset.iblBands)
            .intensity(preset.iblIntensity)
            .build(engine)
        modelViewer.scene.indirectLight = ibl
        currentIbl = ibl

        currentSkybox?.let { engine.destroySkybox(it) }
        val sky = Skybox.Builder()
            .color(preset.skyColor[0], preset.skyColor[1], preset.skyColor[2], 1.0f)
            .build(engine)
        modelViewer.scene.skybox = sky
        currentSkybox = sky

        modelViewer.renderer.clearOptions = modelViewer.renderer.clearOptions.apply {
            clear = true
            clearColor = preset.skyColor
        }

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
        if (!modelLoaded) return
        val tm = modelViewer.engine.transformManager
        val liftMap = mapOf(
            "cliff_pavilions_f1" to explode * 3.2f,
            "cliff_pavilions_f2" to explode * 6.4f,
            "light_terraces_f1" to explode * 3.6f,
            "panorama_crown_f1" to explode * 4.2f
        )
        for ((name, dy) in liftMap) {
            val entity = nodeEntities[name] ?: continue
            val base = baseLocalMatrices[entity] ?: continue
            val inst = tm.getInstance(entity)
            if (inst != 0) {
                val updated = base.copyOf()
                updated[13] = base[13] + dy
                tm.setTransform(inst, updated)
            }
        }
    }

    fun focusCollection(zone: String) {
        if (!modelLoaded) return
        val (yawDeg, pitchDeg, dist) = when (zone) {
            "cliff-pavilions" -> Triple(-38f, 24f, 0.92f)
            "light-terraces" -> Triple(8f, 26f, 0.88f)
            "panorama-crown" -> Triple(34f, 28f, 0.86f)
            else -> Triple(-30f, 24f, 1.18f)
        }
        val radY = Math.toRadians(yawDeg.toDouble())
        val radP = Math.toRadians(pitchDeg.toDouble())
        val ex = (dist * cos(radP) * sin(radY)).toFloat()
        val ey = (dist * sin(radP)).toFloat()
        val ez = (dist * cos(radP) * cos(radY)).toFloat()
        runCatching {
            val tmp = Manipulator.Builder()
                .targetPosition(0f, 0.02f, 0f)
                .orbitHomePosition(ex, ey, ez)
                .build(Manipulator.Mode.ORBIT)
            manipulator.jumpToBookmark(tmp.homeBookmark)
            Log.i(TAG, "Focused zone=$zone eye=($ex,$ey,$ez)")
        }.onFailure {
            Log.w(TAG, "focusCollection failed for $zone", it)
        }
    }

    fun destroy() {
        if (destroyed) return
        destroyed = true
        runCatching {
            val engine = modelViewer.engine
            currentIbl?.let { engine.destroyIndirectLight(it) }
            currentIbl = null
            currentSkybox?.let { engine.destroySkybox(it) }
            currentSkybox = null
            modelViewer.destroyModel()
        }
    }
}

/**
 * Real Google Filament PBR 3D viewer rendering the custom Blender GLB (`assets/models/maqam-estate.glb`).
 * Uses TextureView with adaptive quality (full 60Hz PBR+shadows+FXAA on hardware GPUs, throttled safe profile on software emulators).
 * Separates LOADING / READY / FIRST_FRAME / FAILED states and stops Choreographer cleanly on pause/stop/dispose/error.
 */
@SuppressLint("ClickableViewAccessibility")
@Composable
fun FilamentMaquetteView(
    lightMode: Int,
    explode: Float,
    selectedZone: String,
    resetSignal: Int,
    modifier: Modifier = Modifier,
    onStateChange: (FilamentViewerState) -> Unit = {},
    onFallbackNeeded: () -> Unit = {}
) {
    val lifecycleOwner = LocalLifecycleOwner.current
    val controllerHolder = remember { arrayOfNulls<MaqamFilamentController>(1) }

    val frameCallback = remember {
        object : Choreographer.FrameCallback {
            var active = true
            var consecutiveErrors = 0
            override fun doFrame(frameTimeNanos: Long) {
                if (!active) return
                val ctrl = controllerHolder[0]
                var delayMs = 0L
                if (ctrl != null && ctrl.modelLoaded && !ctrl.destroyed && ctrl.textureView.isAvailable) {
                    val t0 = System.nanoTime()
                    val ok = runCatching {
                        ctrl.modelViewer.render(frameTimeNanos)
                        ctrl.framesRendered++
                        if (ctrl.framesRendered == 1) {
                            Log.i(TAG, "Rendered frame #1 size=${ctrl.textureView.width}x${ctrl.textureView.height}")
                            onStateChange(FilamentViewerState.FIRST_FRAME)
                        } else if (ctrl.framesRendered == 10 || ctrl.framesRendered == 30) {
                            Log.i(TAG, "Rendered frame #${ctrl.framesRendered} size=${ctrl.textureView.width}x${ctrl.textureView.height}")
                        }
                    }.onFailure { err ->
                        consecutiveErrors++
                        if (!ctrl.renderErrorLogged) {
                            ctrl.renderErrorLogged = true
                            Log.e(TAG, "Filament render() failed", err)
                        }
                    }.isSuccess
                    if (ok) {
                        consecutiveErrors = 0
                    } else if (consecutiveErrors >= 3) {
                        active = false
                        Choreographer.getInstance().removeFrameCallback(this)
                        onStateChange(FilamentViewerState.FAILED)
                        onFallbackNeeded()
                        return
                    }
                    val elapsedMs = (System.nanoTime() - t0) / 1_000_000L
                    delayMs = if (ctrl.softwareMode) 280L else if (elapsedMs > 45L) 32L else 0L
                } else if (ctrl?.softwareMode == true) {
                    delayMs = 150L
                }
                if (!active) return
                Choreographer.getInstance().removeFrameCallback(this)
                if (delayMs > 0L) {
                    Choreographer.getInstance().postFrameCallbackDelayed(this, delayMs)
                } else {
                    Choreographer.getInstance().postFrameCallback(this)
                }
            }
        }
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_RESUME -> {
                    frameCallback.active = true
                    Choreographer.getInstance().removeFrameCallback(frameCallback)
                    Choreographer.getInstance().postFrameCallback(frameCallback)
                }
                Lifecycle.Event.ON_PAUSE, Lifecycle.Event.ON_STOP -> {
                    frameCallback.active = false
                    Choreographer.getInstance().removeFrameCallback(frameCallback)
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        Choreographer.getInstance().removeFrameCallback(frameCallback)
        Choreographer.getInstance().postFrameCallback(frameCallback)
        onDispose {
            frameCallback.active = false
            Choreographer.getInstance().removeFrameCallback(frameCallback)
            lifecycleOwner.lifecycle.removeObserver(observer)
            controllerHolder[0]?.destroy()
            controllerHolder[0] = null
        }
    }

    LaunchedEffect(lightMode) { controllerHolder[0]?.applyLighting(lightMode) }
    LaunchedEffect(explode) { controllerHolder[0]?.applyExplode(explode) }
    LaunchedEffect(selectedZone, resetSignal) { controllerHolder[0]?.focusCollection(selectedZone) }

    AndroidView(
        factory = { ctx ->
            onStateChange(FilamentViewerState.LOADING)
            TextureView(ctx).apply {
                isOpaque = true
                val ctrl = MaqamFilamentController(ctx, this)
                controllerHolder[0] = ctrl
                if (ctrl.loadError != null) {
                    frameCallback.active = false
                    Choreographer.getInstance().removeFrameCallback(frameCallback)
                    onStateChange(FilamentViewerState.FAILED)
                    onFallbackNeeded()
                } else {
                    ctrl.applyLighting(lightMode)
                    ctrl.applyExplode(explode)
                    onStateChange(FilamentViewerState.READY)
                }
                setOnTouchListener { v, event ->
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


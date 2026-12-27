# Gson / Retrofit DTO preservation
-keepattributes Signature
-keepattributes *Annotation*
-keep class run.cloud.maqama.app.data.remote.** { *; }
-keep class run.cloud.maqama.app.data.local.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}
# Room
-keep class * extends androidx.room.RoomDatabase { *; }
-dontwarn androidx.room.paging.**
# Media3
-dontwarn androidx.media3.**

# Keep Google Filament JNI & gltfio classes intact under R8
-keep class com.google.android.filament.** { *; }
-dontwarn com.google.android.filament.**

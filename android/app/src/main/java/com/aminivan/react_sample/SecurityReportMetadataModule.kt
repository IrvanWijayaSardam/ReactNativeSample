package com.aminivan.react_sample

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Writes the AppSealing custom metadata (sent as `customMetadata` in security reports).
 *
 * There is no SDK API: the sealed app reads the SharedPreferences file `dr_custom_metadata`
 * by itself. JS storage (AsyncStorage etc.) is NOT read, so values must be written here,
 * natively, with the plain SharedPreferences API.
 *
 * Invalid entries would be dropped silently by the sealed app, so they are rejected here
 * instead, so JS gets an error.
 */
class SecurityReportMetadataModule(
    reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "SecurityReportMetadata"

    private fun prefs(): SharedPreferences =
        reactApplicationContext.applicationContext
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    @ReactMethod
    fun setString(key: String, value: String, promise: Promise) {
        val size = value.toByteArray(Charsets.UTF_8).size
        if (size !in 1..MAX_VALUE_BYTES) {
            promise.reject(E_INVALID, "Value for '$key' must be 1..$MAX_VALUE_BYTES UTF-8 bytes (was $size)")
            return
        }
        write(key, promise) { putString(key, value) }
    }

    /** Whole numbers are stored as Long, others as Float. NaN / Infinity are rejected. */
    @ReactMethod
    fun setNumber(key: String, value: Double, promise: Promise) {
        if (value.isNaN() || value.isInfinite()) {
            promise.reject(E_INVALID, "Value for '$key' must be a finite number")
            return
        }
        val isWhole = value == Math.floor(value) && Math.abs(value) <= MAX_SAFE_INTEGER
        write(key, promise) {
            remove(key) // avoid a stale value of another type under the same key
            if (isWhole) putLong(key, value.toLong()) else putFloat(key, value.toFloat())
        }
    }

    @ReactMethod
    fun setBoolean(key: String, value: Boolean, promise: Promise) {
        write(key, promise) { putBoolean(key, value) }
    }

    /** Returns the stored String for [key], or null if absent / not a String. */
    @ReactMethod
    fun getString(key: String, promise: Promise) {
        promise.resolve(prefs().all[key] as? String)
    }

    @ReactMethod
    fun remove(key: String, promise: Promise) {
        prefs().edit().remove(key).commit()
        promise.resolve(null)
    }

    /** Removes every entry. Do not delete the file itself (deleteSharedPreferences). */
    @ReactMethod
    fun clear(promise: Promise) {
        prefs().edit().clear().commit()
        promise.resolve(null)
    }

    private fun write(key: String, promise: Promise, block: SharedPreferences.Editor.() -> Unit) {
        val keySize = key.toByteArray(Charsets.UTF_8).size
        if (keySize !in 1..MAX_KEY_BYTES) {
            promise.reject(E_INVALID, "Key must be 1..$MAX_KEY_BYTES UTF-8 bytes (was $keySize)")
            return
        }
        val prefs = prefs()
        if (!prefs.contains(key) && prefs.all.size >= MAX_ENTRIES) {
            promise.reject(E_INVALID, "At most $MAX_ENTRIES entries are sent; remove one before adding '$key'")
            return
        }
        // React methods run on the native-modules thread, so a synchronous commit is fine.
        val editor = prefs.edit()
        editor.block()
        if (editor.commit()) promise.resolve(null)
        else promise.reject(E_WRITE, "Failed to write '$key'")
    }

    companion object {
        // Only this file name is read by the sealed app. Do not change it.
        private const val PREFS_NAME = "dr_custom_metadata"
        private const val MAX_ENTRIES = 5
        private const val MAX_KEY_BYTES = 64
        private const val MAX_VALUE_BYTES = 512
        private const val MAX_SAFE_INTEGER = 9007199254740991.0
        private const val E_INVALID = "E_INVALID_METADATA"
        private const val E_WRITE = "E_WRITE_FAILED"
    }
}

package com.example.data.model

import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.util.Base64
import java.util.UUID
import java.util.zip.GZIPInputStream
import java.util.zip.GZIPOutputStream

data class SyncMealSlot(
    val dayOfWeek: Int,
    val period: String,
    val mealName: String,
    val soupName: String? = null,
    val swallowName: String? = null,
    val proteinName: String? = null,
    val drinkName: String? = null,
    val isCompleted: Boolean = false,
    val isLocked: Boolean = false
)

data class MenuSyncPayload(
    val syncId: String = UUID.randomUUID().toString(),
    val householdName: String,
    val primaryCuisine: String,
    val secondaryCuisine: String,
    val planTitle: String,
    val todayIndex: Int,
    val todayDateFormatted: String,
    val todayNote: String = "",
    val timestamp: Long = System.currentTimeMillis(),
    val slots: List<SyncMealSlot>
) {
    fun toJson(): String {
        val root = JSONObject()
        root.put("id", syncId)
        root.put("hn", householdName)
        root.put("pc", primaryCuisine)
        root.put("sc", secondaryCuisine)
        root.put("pt", planTitle)
        root.put("ti", todayIndex)
        root.put("td", todayDateFormatted)
        root.put("tn", todayNote)
        root.put("ts", timestamp)

        val slotsArray = JSONArray()
        for (slot in slots) {
            val sObj = JSONObject()
            sObj.put("d", slot.dayOfWeek)
            sObj.put("p", slot.period)
            sObj.put("m", slot.mealName)
            if (slot.soupName != null) sObj.put("s", slot.soupName)
            if (slot.swallowName != null) sObj.put("sw", slot.swallowName)
            if (slot.proteinName != null) sObj.put("pr", slot.proteinName)
            if (slot.drinkName != null) sObj.put("dr", slot.drinkName)
            sObj.put("c", if (slot.isCompleted) 1 else 0)
            sObj.put("l", if (slot.isLocked) 1 else 0)
            slotsArray.put(sObj)
        }
        root.put("slots", slotsArray)
        return root.toString()
    }

    fun toCompressedString(): String {
        val json = toJson()
        return try {
            val byteOut = ByteArrayOutputStream()
            val gzip = GZIPOutputStream(byteOut)
            gzip.write(json.toByteArray(Charsets.UTF_8))
            gzip.close()
            "NGSYNC:" + Base64.getEncoder().encodeToString(byteOut.toByteArray())
        } catch (e: Exception) {
            "NGSYNC_RAW:$json"
        }
    }

    companion object {
        fun fromCompressedString(encoded: String): MenuSyncPayload? {
            return try {
                val clean = encoded.trim()
                val jsonStr = when {
                    clean.startsWith("NGSYNC:") -> {
                        val base64Data = clean.removePrefix("NGSYNC:")
                        val bytes = Base64.getDecoder().decode(base64Data)
                        val gzipIn = GZIPInputStream(ByteArrayInputStream(bytes))
                        gzipIn.bufferedReader(Charsets.UTF_8).use { it.readText() }
                    }
                    clean.startsWith("NGSYNC_RAW:") -> {
                        clean.removePrefix("NGSYNC_RAW:")
                    }
                    clean.startsWith("{") -> clean
                    else -> {
                        // Attempt raw base64 decode
                        val bytes = Base64.getDecoder().decode(clean)
                        val gzipIn = GZIPInputStream(ByteArrayInputStream(bytes))
                        gzipIn.bufferedReader(Charsets.UTF_8).use { it.readText() }
                    }
                }
                fromJson(jsonStr)
            } catch (e: Exception) {
                null
            }
        }

        fun fromJson(jsonStr: String): MenuSyncPayload? {
            return try {
                val root = JSONObject(jsonStr)
                val syncId = root.optString("id", UUID.randomUUID().toString())
                val householdName = root.optString("hn", "Nigerian Household")
                val primaryCuisine = root.optString("pc", "Yoruba")
                val secondaryCuisine = root.optString("sc", "Popular across Nigeria")
                val planTitle = root.optString("pt", "Weekly Timetable")
                val todayIndex = root.optInt("ti", 0)
                val todayDateFormatted = root.optString("td", "")
                val todayNote = root.optString("tn", "")
                val timestamp = root.optLong("ts", System.currentTimeMillis())

                val slotsArray = root.optJSONArray("slots") ?: JSONArray()
                val slots = mutableListOf<SyncMealSlot>()
                for (i in 0 until slotsArray.length()) {
                    val sObj = slotsArray.getJSONObject(i)
                    slots.add(
                        SyncMealSlot(
                            dayOfWeek = sObj.getInt("d"),
                            period = sObj.getString("p"),
                            mealName = sObj.getString("m"),
                            soupName = if (sObj.has("s")) sObj.getString("s") else null,
                            swallowName = if (sObj.has("sw")) sObj.getString("sw") else null,
                            proteinName = if (sObj.has("pr")) sObj.getString("pr") else null,
                            drinkName = if (sObj.has("dr")) sObj.getString("dr") else null,
                            isCompleted = sObj.optInt("c", 0) == 1,
                            isLocked = sObj.optInt("l", 0) == 1
                        )
                    )
                }

                MenuSyncPayload(
                    syncId = syncId,
                    householdName = householdName,
                    primaryCuisine = primaryCuisine,
                    secondaryCuisine = secondaryCuisine,
                    planTitle = planTitle,
                    todayIndex = todayIndex,
                    todayDateFormatted = todayDateFormatted,
                    todayNote = todayNote,
                    timestamp = timestamp,
                    slots = slots
                )
            } catch (e: Exception) {
                null
            }
        }
    }
}

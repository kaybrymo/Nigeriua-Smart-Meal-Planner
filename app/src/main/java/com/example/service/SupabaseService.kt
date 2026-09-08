package com.example.service

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.util.concurrent.TimeUnit

object SupabaseService {
    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .build()

    suspend fun testSupabaseConnection(url: String, anonKey: String): Result<String> = withContext(Dispatchers.IO) {
        if (url.isBlank()) {
            return@withContext Result.failure(Exception("Supabase URL cannot be empty"))
        }

        val sanitizedUrl = if (url.endsWith("/")) url else "$url/"
        val pingUrl = "${sanitizedUrl}rest/v1/"

        try {
            val requestBuilder = Request.Builder()
                .url(pingUrl)
                .get()

            if (anonKey.isNotBlank()) {
                requestBuilder.addHeader("apikey", anonKey)
                requestBuilder.addHeader("Authorization", "Bearer $anonKey")
            }

            val startTime = System.currentTimeMillis()
            val response = client.newCall(requestBuilder.build()).execute()
            val latency = System.currentTimeMillis() - startTime

            // Supabase rest/v1 endpoint returns 200 with OpenAPI specs or 401 if key needed
            if (response.isSuccessful || response.code == 200 || response.code == 401) {
                if (response.code == 401 && anonKey.isBlank()) {
                    Result.success("Endpoint reached (${latency}ms). Add Anon Key to complete authentication.")
                } else if (response.isSuccessful || response.code == 200) {
                    Result.success("Connected to Supabase successfully (${latency}ms latency).")
                } else {
                    Result.success("Endpoint verified (${latency}ms, Status: ${response.code}).")
                }
            } else {
                Result.failure(Exception("Supabase returned HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(Exception("Failed to reach Supabase: ${e.localizedMessage ?: e.message}"))
        }
    }
}

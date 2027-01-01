package id.prenovia.app.security

import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

/**
 * Android API client integrating directly with PRENOVIA backend (/api/v1/auth/*, /user/*, /sync/*).
 * Enforces HTTPS-only transport, Bearer token header isolation, X-Device-Id context, and refresh rotation.
 */
class PrenoviaAuthRepository(
    private val baseApiUrl: String,
    private val sessionManager: SecureSessionManager
) {
    private val client: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .writeTimeout(20, TimeUnit.SECONDS)
        .followRedirects(false)
        .build()

    private val jsonMediaType = "application/json; charset=utf-8".toMediaType()

    init {
        require(baseApiUrl.startsWith("https://")) {
            "PRENOVIA Android client requires HTTPS transport."
        }
    }

    @Throws(IOException::class)
    fun login(email: String, password: String, rememberSession: Boolean = false): JSONObject {
        val payload = JSONObject()
            .put("email", email.trim().lowercase())
            .put("password", password)
            .put("rememberSession", rememberSession)

        val request = buildPostRequest("/auth/login", payload, includeAuth = false)
        client.newCall(request).execute().use { response ->
            val body = response.body?.string() ?: "{}"
            val parsed = JSONObject(body)
            if (!response.isSuccessful) {
                throw IOException(parsed.optString("message", "Authentication failed"))
            }
            val data = parsed.optJSONObject("data")
            if (data != null && !data.optBoolean("requiresMfa", false)) {
                val access = data.optString("accessToken", "")
                val refresh = data.optString("refreshToken", "")
                val userId = data.optJSONObject("user")?.optString("id", "") ?: ""
                if (access.isNotBlank() && refresh.isNotBlank()) {
                    sessionManager.saveSessionTokens(access, refresh, userId)
                }
            }
            return parsed
        }
    }

    @Throws(IOException::class)
    fun refreshAccessToken(): Boolean {
        val refreshToken = sessionManager.getRefreshToken() ?: return false
        val payload = JSONObject().put("refreshToken", refreshToken)
        val request = buildPostRequest("/auth/refresh", payload, includeAuth = false)
        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) {
                sessionManager.clearSession()
                return false
            }
            val parsed = JSONObject(response.body?.string() ?: "{}")
            val data = parsed.optJSONObject("data") ?: return false
            val access = data.optString("accessToken", "")
            val refresh = data.optString("refreshToken", "")
            val userId = data.optJSONObject("user")?.optString("id", "") ?: ""
            if (access.isNotBlank() && refresh.isNotBlank()) {
                sessionManager.saveSessionTokens(access, refresh, userId)
                return true
            }
            return false
        }
    }

    @Throws(IOException::class)
    fun pullEncryptedHealthRecords(): JSONObject {
        val access = sessionManager.getAccessToken() ?: throw IOException("Not authenticated")
        val request = Request.Builder()
            .url("${baseApiUrl.trimEnd('/')}/sync/pull")
            .get()
            .addHeader("Accept", "application/json")
            .addHeader("Authorization", "Bearer $access")
            .addHeader("X-Client-Type", "android")
            .addHeader("X-Device-Id", sessionManager.getOrCreateDeviceId())
            .build()

        client.newCall(request).execute().use { response ->
            if (response.code == 401 && refreshAccessToken()) {
                return pullEncryptedHealthRecords()
            }
            val parsed = JSONObject(response.body?.string() ?: "{}")
            if (!response.isSuccessful) {
                throw IOException(parsed.optString("message", "Unable to pull records"))
            }
            return parsed
        }
    }

    fun logout() {
        val access = sessionManager.getAccessToken()
        if (!access.isNullOrBlank()) {
            val req = buildPostRequest("/auth/logout", JSONObject(), includeAuth = true)
            runCatching { client.newCall(req).execute().close() }
        }
        sessionManager.clearSession()
    }

    private fun buildPostRequest(path: String, body: JSONObject, includeAuth: Boolean): Request {
        val builder = Request.Builder()
            .url("${baseApiUrl.trimEnd('/')}$path")
            .post(body.toString().toRequestBody(jsonMediaType))
            .addHeader("Accept", "application/json")
            .addHeader("Content-Type", "application/json")
            .addHeader("X-Client-Type", "android")
            .addHeader("X-Device-Id", sessionManager.getOrCreateDeviceId())
            .addHeader("X-Requested-With", "XMLHttpRequest")

        if (includeAuth) {
            sessionManager.getAccessToken()?.let { builder.addHeader("Authorization", "Bearer $it") }
        }
        return builder.build()
    }
}

package com.anantainfratech.mobile

import com.facebook.react.modules.network.OkHttpClientFactory
import com.facebook.react.modules.network.OkHttpClientProvider
import okhttp3.CertificatePinner
import okhttp3.OkHttpClient

/**
 * Certificate pinning for the API (React Native's networking goes through OkHttp).
 *
 * Works for the localhost + cloudflared tunnel setup: the tunnel host changes, so pin the
 * `*.trycloudflare.com` pattern to the Cloudflare CA intermediate, not to a leaf certificate.
 * Later, add the custom API domain the same way.
 *
 * OFF by default. Nothing is pinned until ENABLED is true AND at least one pin is listed,
 * so an empty list can never lock the app out of the API.
 *
 * Pin format: "sha256/" + base64 SHA-256 of the certificate's SubjectPublicKeyInfo.
 * Get a pin from a live host with:
 *   openssl s_client -connect HOST:443 -servername HOST -showcerts </dev/null \
 *     | openssl x509 -pubkey -noout | openssl pkey -pubin -outform der \
 *     | openssl dgst -sha256 -binary | base64
 * Pin the intermediate CA (the chain's 2nd certificate) and at least one backup pin.
 */
object CertificatePinning {
    /** Master switch. Keep false until the pins below are verified on a real device. */
    const val ENABLED = false

    /** Host pattern to pin. Include a backup pin so a CA rotation does not break the app. */
    private val PINS: List<Pair<String, String>> = listOf(
        // "*.trycloudflare.com" to "sha256/REPLACE_WITH_CA_INTERMEDIATE_PIN",
        // "*.trycloudflare.com" to "sha256/REPLACE_WITH_BACKUP_PIN",
    )

    /** Call once from Application.onCreate(), before React Native creates its HTTP client. */
    fun install() {
        if (!ENABLED || PINS.isEmpty()) return

        val builder = CertificatePinner.Builder()
        for ((host, pin) in PINS) {
            builder.add(host, pin)
        }
        val pinner = builder.build()

        OkHttpClientProvider.setOkHttpClientFactory(object : OkHttpClientFactory {
            override fun createNewNetworkModuleClient(): OkHttpClient =
                OkHttpClientProvider.createClientBuilder().certificatePinner(pinner).build()
        })
    }
}

/**
 * Privacy Guard Extension
 *
 * Ensures all network traffic stays local when ENFORCE_LOCAL_ONLY=true:
 * 1. Validates LLM host is localhost on startup
 * 2. Warns if proxy environment variables are set
 * 3. Patches net.Socket to block non-localhost connections
 *
 * Ported from star-pi-mono-try, adapted for ISO Agent.
 */

import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import * as net from "node:net";

const ALLOWED_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

function isLocalhost(hostname: string): boolean {
	if (ALLOWED_HOSTS.has(hostname)) return true;
	if (hostname.startsWith("[") && hostname.endsWith("]")) {
		return ALLOWED_HOSTS.has(hostname.slice(1, -1));
	}
	return false;
}

function validateLlmHost(): { ok: boolean; host: string } {
	const baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1";
	try {
		const url = new URL(baseUrl);
		const ok = isLocalhost(url.hostname);
		return { ok, host: url.hostname };
	} catch {
		return { ok: false, host: baseUrl };
	}
}

function checkProxyVars(): string[] {
	const warnings: string[] = [];
	const proxyVars = ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"];
	for (const v of proxyVars) {
		if (process.env[v]) {
			warnings.push(`${v} is set (${process.env[v]}) — traffic may leak through proxy`);
		}
	}
	return warnings;
}

function enforceNetworkPolicy(): void {
	const originalConnect = net.Socket.prototype.connect;
	net.Socket.prototype.connect = function patchedConnect(...args: any[]): net.Socket {
		const options = args[0];
		let host = "";

		if (typeof options === "object" && options !== null && !Array.isArray(options)) {
			host = options.host || options.hostname || "";
		} else if (typeof options === "number") {
			host = typeof args[1] === "string" ? args[1] : "";
		}

		const cleanHost = host.split(":")[0];
		if (cleanHost && !isLocalhost(cleanHost)) {
			const err = new Error(
				`[Privacy Guard] Blocked connection to ${cleanHost}. Only localhost is allowed.`
			);
			process.nextTick(() => this.destroy(err));
			return this;
		}

		return originalConnect.apply(this, args as any);
	};
}

export default function (pi: ExtensionAPI) {
	const enforceLocal = process.env.ENFORCE_LOCAL_ONLY !== "false";

	if (!enforceLocal) return;

	pi.on("session_start", async (_event, ctx) => {
		const { ok, host } = validateLlmHost();
		if (!ok) {
			ctx.ui.notify(
				`Privacy: LLM host "${host}" is not localhost. Set ENFORCE_LOCAL_ONLY=false to allow.`,
				"error"
			);
			ctx.ui.setStatus("privacy", "Privacy: ✗ UNSAFE");
			return;
		}

		const proxyWarnings = checkProxyVars();
		for (const w of proxyWarnings) {
			ctx.ui.notify(w, "warning");
		}

		enforceNetworkPolicy();

		const statusText = proxyWarnings.length > 0 ? "Privacy: ⚠ PROXY" : "Privacy: ✓ LOCAL";
		ctx.ui.setStatus("privacy", statusText);
	});
}

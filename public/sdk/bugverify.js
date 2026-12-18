(function (global) {
  "use strict";

  var MAX_LOGS = 100;
  var SENSITIVE_RE =
    /(password|token|authorization|secret|api_key|apikey|cookie)\s*[:=]\s*["']?[^"'\s,}]+/gi;

  function redact(value) {
    if (typeof value !== "string") return String(value);
    return value.replace(SENSITIVE_RE, "$1=[REDACTED]");
  }

  var state = {
    sdkKey: "",
    endpoint: "/api/sdk/logs",
    logs: [],
    initialized: false,
  };

  function pushLog(entry) {
    state.logs.push({
      level: entry.level,
      message: redact(entry.message).slice(0, 4000),
      stack: entry.stack ? redact(entry.stack).slice(0, 8000) : undefined,
      url: global.location ? global.location.href : undefined,
      timestamp: new Date().toISOString(),
    });
    if (state.logs.length > MAX_LOGS) {
      state.logs.shift();
    }
  }

  var BugVerify = {
    init: function (config) {
      if (!config || !config.sdkKey) {
        console.warn("[BugVerify] sdkKey is required to initialize.");
        return;
      }
      state.sdkKey = config.sdkKey;
      if (config.endpoint) state.endpoint = config.endpoint;

      if (state.initialized) return;
      state.initialized = true;

      var originalError = console.error;
      console.error = function () {
        try {
          var args = Array.prototype.slice.call(arguments);
          pushLog({
            level: "error",
            message: args.map(redact).join(" "),
          });
        } catch {
          // Ignore serialization errors
        }
        return originalError.apply(console, arguments);
      };

      global.addEventListener("error", function (event) {
        pushLog({
          level: "error",
          message: event.message || "Uncaught error",
          stack: event.error && event.error.stack ? event.error.stack : undefined,
        });
      });

      global.addEventListener("unhandledrejection", function (event) {
        var reason = event.reason;
        pushLog({
          level: "unhandledrejection",
          message:
            reason && reason.message
              ? reason.message
              : redact(reason || "Unhandled promise rejection"),
          stack: reason && reason.stack ? reason.stack : undefined,
        });
      });
    },

    getLogs: function () {
      return state.logs.slice();
    },

    clearLogs: function () {
      state.logs = [];
    },

    exportJson: function () {
      return JSON.stringify(state.logs, null, 2);
    },

    sendToBug: function (bugCode) {
      if (!state.sdkKey || !bugCode || state.logs.length === 0) {
        return Promise.resolve({ ok: false, reason: "Missing key, bugCode, or logs" });
      }
      return fetch(state.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sdkKey: state.sdkKey,
          bugCode: bugCode,
          logs: state.logs,
        }),
      }).then(function (res) {
        return res.json();
      });
    },
  };

  global.BugVerify = BugVerify;
})(typeof window !== "undefined" ? window : this);

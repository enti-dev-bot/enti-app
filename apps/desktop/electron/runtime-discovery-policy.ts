interface RuntimeProductPolicy {
  allowDiscoveredHermesRuntime?: boolean
}

interface RuntimeDiscoveryEnvironment {
  HERMES_DESKTOP_HERMES?: string
  HERMES_DESKTOP_IGNORE_EXISTING?: string
}

export interface RuntimeDiscoveryPolicy {
  probeHermesCommand: boolean
  probeSystemPython: boolean
}

/**
 * Decide whether Desktop may borrow a Hermes runtime outside its product home.
 * Explicit deployment overrides remain available, but an isolated product can
 * disable PATH and system-Python discovery so first launch bootstraps its own
 * managed runtime instead of silently adopting another installed product.
 */
export function resolveRuntimeDiscoveryPolicy(
  product: RuntimeProductPolicy,
  environment: RuntimeDiscoveryEnvironment
): RuntimeDiscoveryPolicy {
  if (environment.HERMES_DESKTOP_IGNORE_EXISTING === '1') {
    return { probeHermesCommand: false, probeSystemPython: false }
  }

  const allowDiscovery = product.allowDiscoveredHermesRuntime !== false
  const hasExplicitHermesCommand = Boolean(environment.HERMES_DESKTOP_HERMES)

  return {
    probeHermesCommand: allowDiscovery || hasExplicitHermesCommand,
    probeSystemPython: allowDiscovery
  }
}

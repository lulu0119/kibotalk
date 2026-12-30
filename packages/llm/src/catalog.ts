import { fetchModelsDev, resolveRoute, type Model, type Provider } from '@xsai-ext/providers'
import type { TextProtocol } from './index'

export type { Provider }

const textProtocols: TextProtocol[] = ['chat', 'responses', 'messages']

export function isTextProtocol(value: string): value is TextProtocol {
  return textProtocols.some((protocol) => protocol === value)
}

export function availableTextProtocols(_provider: Provider, model: Model): TextProtocol[] {
  const preferences = new Set([...Object.keys(model.routes), ...textProtocols])
  return [...preferences].filter(isTextProtocol).filter((protocol) => {
    const candidate = model.routes[protocol]
    return candidate && !candidate.variables?.length
  })
}

export function route(provider: Provider, modelId: string, protocols: readonly TextProtocol[]) {
  return resolveRoute(provider, modelId, { protocols }).route
}

let catalogRequest: Promise<Provider[]> | undefined

export function loadCatalog() {
  return catalogRequest ??= fetchModelsDev({
    types: ['chat'],
    signal: AbortSignal.timeout(12000),
  }).then((providers) => (
    Object.values(providers)
      .filter((provider) => Object.values(provider.models).some((model) => availableTextProtocols(provider, model).length))
      .sort((left, right) => left.name.localeCompare(right.name))
  )).catch((cause) => {
    catalogRequest = undefined
    throw cause
  })
}

import { build } from 'esbuild'
import { buildOptions, standaloneOptions } from './esbuild-config.mjs'

await build(buildOptions)
await build(standaloneOptions)

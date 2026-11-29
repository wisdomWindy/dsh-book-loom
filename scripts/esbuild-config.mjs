import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const reactShim = path.join(root, 'src/react-shim.cjs')

const shared = {
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['chrome120'],
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  legalComments: 'none',
  logLevel: 'info',
}

// 宿主客户端 bundle：React 由 DSH 宿主模块表提供，经 react-shim 取全局实例。
export const buildOptions = {
  ...shared,
  entryPoints: [path.join(root, 'src/client-entry.js')],
  outfile: path.join(root, 'client.js'),
  plugins: [{
    name: 'host-react',
    setup(builder) {
      builder.onResolve({ filter: /^react$/ }, () => ({ path: reactShim }))
    },
  }],
}

// 独立 HTML 互动页 bundle：React / ReactDOM / d3-force / lucide-react 全部本地打包，
// 不依赖宿主模块表，可由宿主 webServer 同源托管后在浏览器直接打开。
export const standaloneOptions = {
  ...shared,
  entryPoints: [path.join(root, 'src/standalone-entry.jsx')],
  outfile: path.join(root, 'standalone.js'),
}

import nodeResolve from '@rollup/plugin-node-resolve'
import * as rollup from 'rollup'
import typescript from '@rollup/plugin-typescript'
import cleanup from 'js-cleanup'
import commonjs from '@rollup/plugin-commonjs'
import replace from '@rollup/plugin-replace'
import dynamicImportVars from '@rollup/plugin-dynamic-import-vars'
import importMetaAssetsPlugin from './plugins/import-meta-assets-plugin.js'
import copy from 'rollup-plugin-copy'
import * as fs from 'node:fs'
import * as nodePath from 'node:path'
import carryDtsPlugin from './plugins/rollup-carry-dts-plugin.js'
import { configuredSubpackagePlugin } from './tools/configuredSubpackagePlugin.js'
import css from './plugins/css-import-plugin.js'
import {
  relativizeVscodeImportsTransformer,
  resolveVscodePlugin,
  vscodeLocalizationPlugin
} from './tools/vscode.js'
import vscodeAssetGlobMetaUrl from './plugins/vscode-asset-glob-meta-url-plugin.js'
import dynamicImportPolyfillPlugin from './plugins/dynamic-import-polyfill-plugin.js'
import resolveAssetUrlPlugin from './plugins/resolve-asset-url-plugin.js'
import featureIsolationCheckPlugin from './plugins/feature-isolation-check-plugin.js'
import { typeDedupReplaceTransformer } from './tools/typeDedup.js'
import {
  DIST_DIR_MAIN,
  EXTENSIONS,
  SRC_DIR,
  TSCONFIG,
  external,
  VSCODE_SRC_DIR,
  sanitizeFileName,
  BASE_DIR
} from './tools/config.js'
import { transformImportEqualsTransformerFactory } from './tools/typescript.js'
import json from '@rollup/plugin-json'

const serviceOverrideDir = nodePath.resolve(SRC_DIR, 'service-override')
const serviceOverrideEntries = fs
  .readdirSync(serviceOverrideDir, { withFileTypes: true })
  .flatMap((entry) => {
    if (entry.isFile()) {
      return [entry.name]
    }
    if (entry.isDirectory()) {
      return ['classic.ts', 'session.ts', 'common.ts']
        .map((name) => nodePath.join(entry.name, name))
        .filter((name) => fs.existsSync(nodePath.resolve(serviceOverrideDir, name)))
    }
    return []
  })

const input = {
  'extension.api': './src/extension.api.ts',
  'editor.api': './src/editor.api.ts',
  localExtensionHost: './src/localExtensionHost.ts',
  extensions: './src/extensions.ts',
  services: './src/services.ts',
  l10n: './src/l10n.ts',
  assets: './src/assets.ts',
  lifecycle: './src/lifecycle.ts',
  workbench: './src/workbench.ts',
  'missing-services': './src/missing-services.ts',
  tools: './src/tools.ts',
  monaco: './src/monaco.ts',
  css: './src/css.ts',
  ...Object.fromEntries(
    serviceOverrideEntries.map((name) => {
      return [
        `service-override/${name.slice(0, -nodePath.posix.extname(name).length)}`,
        `./src/service-override/${name}`
      ]
    })
  ),
  ...Object.fromEntries(
    fs
      .readdirSync(nodePath.resolve(SRC_DIR, 'workers'), { withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => f.name)
      .map((name) => [`workers/${nodePath.basename(name, '.ts')}`, `./src/workers/${name}`])
  )
}

export default (args: Record<string, string>): rollup.RollupOptions => {
  const vscodeVersion = args['vscode-version']
  delete args['vscode-version']
  const vscodeCommit = args['vscode-commit']
  delete args['vscode-commit']
  const vscodeRef = args['vscode-ref']
  delete args['vscode-ref']
  if (vscodeVersion == null) {
    throw new Error('Vscode version is mandatory')
  }
  return rollup.defineConfig({
    cache: false,
    treeshake: {
      annotations: true,
      preset: 'smallest',
      moduleSideEffects(id) {
        if (id.includes('terminalContribExports') || id.includes('amdX')) {
          return false
        }
        return true
      },
      tryCatchDeoptimization: true
    },
    external,
    output: [
      {
        preserveModules: true,
        preserveModulesRoot: SRC_DIR,
        minifyInternalExports: false,
        sanitizeFileName,
        assetFileNames: 'assets/[name][extname]',
        format: 'esm',
        dir: 'dist/tmp',
        entryFileNames: (chunkInfo) => {
          // Rename node_modules to external so it's not removed while publishing the package
          // tslib and rollup-plugin-styles are bundled
          if (chunkInfo.name.includes('node_modules')) {
            return chunkInfo.name.replace('node_modules', 'external') + '.js'
          }

          return '[name].js'
        },
        hoistTransitiveImports: false
      }
    ],
    input,
    onwarn: (warning, defaultHandler) => {
      if (warning.code !== 'FILE_NAME_CONFLICT') {
        defaultHandler(warning)
      }
    },
    plugins: [
      importMetaAssetsPlugin({
        include: ['**/*.ts', '**/*.js'],
        preserveAssetsRoot: SRC_DIR,
        exclude: ['**/editorWorkerService.js', '**/webWorkerExtensionHost.js']
      }),
      commonjs({
        include: ['**/vscode-semver/**/*', '**/vscode-oniguruma/**/*', '**/vscode-textmate/**/*']
      }),
      resolveAssetUrlPlugin(),
      {
        // The prebuilt agent host crypto module only uses node `crypto` as a fallback when Web
        // Crypto is unavailable, it's unreachable in browsers
        name: 'stub-node-crypto',
        resolveId(source, importer) {
          if (
            (source === 'crypto' || source === 'node:crypto') &&
            importer?.endsWith('/agentHostCryptoModule.js')
          ) {
            return '\0node-crypto-stub'
          }
          return undefined
        },
        load(id) {
          if (id === '\0node-crypto-stub') {
            return 'export default {}'
          }
          return undefined
        }
      },
      nodeResolve({
        extensions: EXTENSIONS
      }),
      carryDtsPlugin({
        external,
        transformers: [typeDedupReplaceTransformer]
      }),
      resolveVscodePlugin(vscodeVersion, vscodeCommit),
      vscodeLocalizationPlugin(),
      typescript({
        noEmitOnError: true,
        tsconfig: TSCONFIG,
        compilerOptions: {
          rootDir: SRC_DIR,
          declaration: true,
          declarationDir: DIST_DIR_MAIN,
          outDir: DIST_DIR_MAIN,
          allowJs: true
        },
        transformers: {
          afterDeclarations: [relativizeVscodeImportsTransformer],
          before: [
            {
              type: 'program',
              factory: transformImportEqualsTransformerFactory
            }
          ]
        }
      }),
      replace({
        BUILD_ID: JSON.stringify(`${vscodeRef}-${crypto.randomUUID()}`),
        'globalThis.require': 'undefined',
        preventAssignment: true
      }),
      vscodeAssetGlobMetaUrl({
        vscodeSrcDir: VSCODE_SRC_DIR,
        nodeModulesDir: nodePath.resolve(BASE_DIR, 'node_modules')
      }),
      css({
        preserveAssetsRoot: SRC_DIR
      }),
      dynamicImportPolyfillPlugin(),
      dynamicImportVars({
        include: ['**/*.ts', '**/*.js'],
        exclude: ['**/amdX.js']
      }),
      json({
        compact: true,
        namedExports: false,
        preferConst: false
      }),
      {
        name: 'cleanup',
        renderChunk(code, chunk) {
          if (chunk.fileName.endsWith('.js')) {
            return cleanup(code, null, {
              comments: 'none',
              sourcemap: false
            }).code
          }
          return undefined
        }
      },
      featureIsolationCheckPlugin({
        // Service identifiers (`.service` files) are shared on purpose
        featureModules: /\/vs\/workbench\/contrib\/(chat|notebook|mcp)\/(?!.*\.service\.js$)/,
        // Service overrides that build on top of those features
        allowedEntries:
          /\/src\/service-override\/(?:(?:chat|chat-cloud|voice|notebook|mcp|interactive|ai|speech|welcome)(?:\/(?:common|classic|session))?|(?:viewCommon|workbench|github)\/session)\.ts$/,
        // ~1109KB with VSCode 1.145: mostly dictation, go to symbol in chat, editor tabs and chat context keys
        maxSize: 1200 * 1024
      }),
      configuredSubpackagePlugin(),
      copy({
        hook: 'writeBundle',
        targets: [
          { src: ['README.md'], dest: 'dist/packages/monaco-vscode-api' },
          {
            src: 'vscode/src/vs/workbench/contrib/debug/common/debugProtocol.d.ts',
            dest: 'dist/packages/monaco-vscode-api/'
          },
          {
            src: 'vscode/src/vscode-dts/*.d.ts',
            dest: 'dist/packages/monaco-vscode-api/vscode-dts'
          }
        ]
      })
    ]
  })
}

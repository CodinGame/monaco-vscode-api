import { ICodeEditorService } from 'vs/editor/browser/services/codeEditorService.service'
import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { ActionViewItemService } from 'vs/platform/actions/browser/actionViewItemService'
import { IUntitledDocumentTelemetryService } from 'vs/workbench/services/untitled/common/untitledDocumentTelemetry.service'
import { UntitledDocumentTelemetry } from 'vs/workbench/contrib/files/browser/untitledDocumentTelemetry'
import { IActionViewItemService } from 'vs/platform/actions/browser/actionViewItemService.service'
import { IContextViewService } from 'vs/platform/contextview/browser/contextView.service'
import { ContextViewService } from 'vs/platform/contextview/browser/contextViewService'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { IProgressService } from 'vs/platform/progress/common/progress.service'
import { BreadcrumbsService } from 'vs/workbench/browser/parts/editor/breadcrumbs'
import { IBreadcrumbsService } from 'vs/workbench/browser/parts/editor/breadcrumbs.service'
import { IViewDescriptorService } from 'vs/workbench/common/views.service'
import { CustomEditorService } from 'vs/workbench/contrib/customEditor/browser/customEditors'
import { ICustomEditorService } from 'vs/workbench/contrib/customEditor/common/customEditor.service'
import { IWebviewService } from 'vs/workbench/contrib/webview/browser/webview.service'
import { WebviewService } from 'vs/workbench/contrib/webview/browser/webviewService'
import { WebviewEditorService } from 'vs/workbench/contrib/webviewPanel/browser/webviewWorkbenchService'
import { IWebviewWorkbenchService } from 'vs/workbench/contrib/webviewPanel/browser/webviewWorkbenchService.service'
import { WebviewViewService } from 'vs/workbench/contrib/webviewView/browser/webviewViewService'
import { IWebviewViewService } from 'vs/workbench/contrib/webviewView/browser/webviewViewService.service'
import { ActivityService } from 'vs/workbench/services/activity/browser/activityService'
import { IActivityService } from 'vs/workbench/services/activity/common/activity.service'
import { BrowserAuxiliaryWindowService } from 'vs/workbench/services/auxiliaryWindow/browser/auxiliaryWindowService'
import { IAuxiliaryWindowService } from 'vs/workbench/services/auxiliaryWindow/browser/auxiliaryWindowService.service'
import { CodeEditorService } from 'vs/workbench/services/editor/browser/codeEditorService'
import { EditorPaneService } from 'vs/workbench/services/editor/browser/editorPaneService'
import { EditorResolverService } from 'vs/workbench/services/editor/browser/editorResolverService'
import { CustomEditorLabelService } from 'vs/workbench/services/editor/common/customEditorLabelService'
import { ICustomEditorLabelService } from 'vs/workbench/services/editor/common/customEditorLabelService.service'
import { IEditorPaneService } from 'vs/workbench/services/editor/common/editorPaneService.service'
import { IEditorResolverService } from 'vs/workbench/services/editor/common/editorResolverService.service'
import { HistoryService } from 'vs/workbench/services/history/browser/historyService'
import { IHistoryService } from 'vs/workbench/services/history/common/history.service'
import { ProgressService } from 'vs/workbench/services/progress/browser/progressService'
import { TextEditorService } from 'vs/workbench/services/textfile/common/textEditorService'
import { ITextEditorService } from 'vs/workbench/services/textfile/common/textEditorService.service'
import { UntitledTextEditorService } from 'vs/workbench/services/untitled/common/untitledTextEditorService'
import { IUntitledTextEditorService } from 'vs/workbench/services/untitled/common/untitledTextEditorService.service'
import { ViewDescriptorService } from 'vs/workbench/services/views/browser/viewDescriptorService'
import { ViewsService } from 'vs/workbench/services/views/browser/viewsService'
import { IViewsService } from 'vs/workbench/services/views/common/viewsService.service'

import { registerAssets } from '../../assets.js'
import { registerServiceInitializePostParticipant } from '../../lifecycle.js'
import { changeUrlDomain } from '../tools/url.js'
import '../tools/editorAssets.js'
import 'vs/workbench/contrib/sessions/common/theme'
import 'vs/workbench/api/browser/viewsExtensionPoint'
import 'vs/workbench/browser/actions/helpActions'
import 'vs/workbench/browser/actions/layoutActions'
import 'vs/workbench/browser/actions/listCommands'
import 'vs/workbench/browser/actions/navigationActions'
import 'vs/workbench/browser/actions/textInputActions'
import 'vs/workbench/browser/actions/widgetNavigationCommands'
import 'vs/workbench/browser/actions/windowActions'
import 'vs/workbench/browser/actions/workspaceActions'
import 'vs/workbench/browser/actions/workspaceCommands'
import 'vs/workbench/browser/parts/editor/editor.contribution'
import 'vs/workbench/browser/parts/editor/editor.contribution._autosave.js'
import 'vs/workbench/browser/style'
import 'vs/workbench/browser/workbench.contribution'
import 'vs/workbench/contrib/callHierarchy/browser/callHierarchy.contribution'
import 'vs/workbench/contrib/customEditor/browser/customEditor.contribution'
import 'vs/workbench/contrib/mediaPreview/browser/mediaPreview.contribution'
import 'vs/workbench/contrib/externalUriOpener/common/externalUriOpener.contribution'
import 'vs/workbench/contrib/files/browser/fileCommands._save.js'
import 'vs/workbench/contrib/files/browser/files.contribution._editorPane.js'
import 'vs/workbench/contrib/codeEditor/browser/markdownEditorPromotion'
import 'vs/workbench/contrib/limitIndicator/browser/limitIndicator.contribution'
import 'vs/workbench/contrib/mergeEditor/browser/mergeEditor.contribution'
import 'vs/workbench/contrib/preferences/browser/keyboardLayoutPicker'
import 'vs/workbench/contrib/sash/browser/sash.contribution'
import 'vs/workbench/contrib/scrollLocking/browser/scrollLocking.contribution'
import 'vs/workbench/contrib/splash/browser/splash.contribution'
import 'vs/workbench/contrib/typeHierarchy/browser/typeHierarchy.contribution'
import 'vs/workbench/contrib/webview/browser/webview.contribution'
import 'vs/workbench/contrib/webviewPanel/browser/webviewPanel.contribution'
import 'vscode/src/vs/workbench/browser/parts/views/media/views.css'

import { ISplashStorageService } from 'vs/workbench/contrib/splash/browser/splash.service.js'
import type { IPartsSplash } from 'vs/platform/theme/common/themeService.js'
import { IEditorService } from 'vs/workbench/services/editor/common/editorService.service.js'
import { EditorService } from 'vs/workbench/services/editor/browser/editorService.js'
import {
  setWebviewBrowserUriMode,
  type WebviewBrowserUriMode
} from 'vs/workbench/contrib/webview/common/webview'

export interface ViewCommonServiceOverrideOptions {
  webviewIframeAlternateDomains?: string
  webviewBrowserUriMode?: WebviewBrowserUriMode
}

let webviewIframeAlternateDomains: string | undefined
registerAssets({
  'vs/workbench/contrib/webview/browser/pre/service-worker.js': () =>
    changeUrlDomain(
      new URL('vs/workbench/contrib/webview/browser/pre/service-worker.js', import.meta.url).href,
      webviewIframeAlternateDomains
    ),
  'vs/workbench/contrib/webview/browser/pre/index.html': () =>
    changeUrlDomain(
      new URL('vs/workbench/contrib/webview/browser/pre/index.html', import.meta.url).href,
      webviewIframeAlternateDomains
    ),
  'vs/workbench/contrib/webview/browser/pre/fake.html': () =>
    changeUrlDomain(
      new URL('vs/workbench/contrib/webview/browser/pre/fake.html', import.meta.url).href,
      webviewIframeAlternateDomains
    )
})

registerServiceInitializePostParticipant(async (accessor) => {
  accessor.get(IHistoryService)
})

function getServiceOverride(options?: ViewCommonServiceOverrideOptions): IEditorOverrideServices {
  if (options?.webviewIframeAlternateDomains != null) {
    webviewIframeAlternateDomains = options.webviewIframeAlternateDomains
  }
  if (options?.webviewBrowserUriMode != null) {
    setWebviewBrowserUriMode(options.webviewBrowserUriMode)
  }

  return {
    [IViewsService.toString()]: new SyncDescriptor(ViewsService, [], false),
    [IViewDescriptorService.toString()]: new SyncDescriptor(ViewDescriptorService, [], true),
    [IActivityService.toString()]: new SyncDescriptor(ActivityService, [], true),

    [ICodeEditorService.toString()]: new SyncDescriptor(CodeEditorService, [], true),
    [ITextEditorService.toString()]: new SyncDescriptor(TextEditorService, [], false),
    [IEditorResolverService.toString()]: new SyncDescriptor(EditorResolverService, [], false),
    [IBreadcrumbsService.toString()]: new SyncDescriptor(BreadcrumbsService, [], true),
    [IContextViewService.toString()]: new SyncDescriptor(ContextViewService, [], true),
    [IUntitledTextEditorService.toString()]: new SyncDescriptor(
      UntitledTextEditorService,
      [],
      true
    ),
    [IHistoryService.toString()]: new SyncDescriptor(HistoryService, [], false),
    [ICustomEditorService.toString()]: new SyncDescriptor(
      CustomEditorService,
      [],
      /** CustomEditorService registers the contribution point, so its instantiation can't be delayed */ false
    ),
    [IWebviewService.toString()]: new SyncDescriptor(WebviewService, [], true),
    [IWebviewViewService.toString()]: new SyncDescriptor(WebviewViewService, [], true),
    [IWebviewWorkbenchService.toString()]: new SyncDescriptor(WebviewEditorService, [], true),
    [IProgressService.toString()]: new SyncDescriptor(ProgressService, [], true),
    [IAuxiliaryWindowService.toString()]: new SyncDescriptor(
      BrowserAuxiliaryWindowService,
      [],
      true
    ),
    [IEditorPaneService.toString()]: new SyncDescriptor(EditorPaneService, [], true),
    [ICustomEditorLabelService.toString()]: new SyncDescriptor(CustomEditorLabelService, [], true),
    [IActionViewItemService.toString()]: new SyncDescriptor(ActionViewItemService, [], true),
    [ISplashStorageService.toString()]: new SyncDescriptor(
      class SplashStorageService implements ISplashStorageService {
        declare readonly _serviceBrand: undefined

        async saveWindowSplash(splash: IPartsSplash): Promise<void> {
          const raw = JSON.stringify(splash)
          localStorage.setItem('monaco-parts-splash', raw)
        }
      },
      [],
      true
    ),
    [IEditorService.toString()]: new SyncDescriptor(EditorService, [undefined], false),
    [IUntitledDocumentTelemetryService.toString()]: new SyncDescriptor(
      UntitledDocumentTelemetry,
      [],
      true
    )
  }
}

export type { WebviewBrowserUriMode }

export default getServiceOverride

import './missing-services'
import './contributions'
import 'vs/editor/editor.all'
import 'vs/editor/standalone/browser/iPadShowKeyboard/iPadShowKeyboard'
import Severity from 'vs/base/common/severity'
import type { ITextModelContentProvider } from 'vs/editor/common/services/resolverService'
import { StorageScope, StorageTarget } from 'vs/platform/storage/common/storage'
import {
  type IEditorOverrideServices,
  StandaloneServices
} from 'vs/editor/standalone/browser/standaloneServices'
import {
  type GetLeadingNonServiceArgs,
  IInstantiationService,
  type ServiceIdentifier,
  type ServicesAccessor
} from 'vs/platform/instantiation/common/instantiation'
import type { IAction } from 'vs/base/common/actions'
import { DisposableStore, type IDisposable } from 'vs/base/common/lifecycle'
import {
  type ILazyWorkbenchContributionInstantiation,
  type IOnEditorWorkbenchContributionInstantiation,
  type IWorkbenchContribution,
  type WorkbenchContributionInstantiation,
  WorkbenchPhase,
  registerWorkbenchContribution2
} from 'vs/workbench/common/contributions'
import { IProductService } from 'vs/platform/product/common/productService.service'
import type { IConfigurationChangeEvent } from 'vs/platform/configuration/common/configuration'
import type { IColorTheme } from 'vs/platform/theme/common/themeService'
import { type EnvironmentOverride, initialize as initializeWorkbench } from './workbench'
import {
  checkServicesNotInitialized,
  checkServicesReady,
  serviceInitializedBarrier,
  serviceInitializedEmitter,
  startup,
  waitServicesReady
} from './lifecycle'
import getQuickAccessOverride from './service-override/quickaccess'
import getFileServiceOverride from './service-override/files'
import getExtensionsServiceOverride from './service-override/extensions'
import getEnvironmentServiceOverride from './service-override/environment'
import getLayoutServiceOverride from './service-override/layout'
import getHostServiceOverride from './service-override/host'
import getBaseServiceOverride from './service-override/base'
import { injectCss } from './css'
import deprecatedProduct from 'vs/platform/product/common/product'
import { mixin } from 'vs/base/common/objects'
import { CommandsRegistry } from 'vs/platform/commands/common/commands'
import { asArray } from 'vs/base/common/arrays'
import { MenuId, MenuRegistry } from 'vs/platform/actions/common/actions'
import { Menu, type IWorkbenchConstructionOptions } from 'vs/workbench/browser/web.api'
import { mark } from 'vs/base/common/performance'

declare global {
  interface Window {
    monacoVscodeApiBuildId?: string
  }
}

if (window.monacoVscodeApiBuildId != null && window.monacoVscodeApiBuildId !== BUILD_ID) {
  throw new Error(
    `Another version of monaco-vscode-api has already been loaded. Trying to load ${BUILD_ID}, ${window.monacoVscodeApiBuildId} is already loaded`
  )
}

window.monacoVscodeApiBuildId = BUILD_ID

/**
 * This function comes from VSCode (vs/workbench/browser/web.factory.ts)
 * It's duplicated here because it's not exported and used in a code we can't simply run
 */
function registerCommands(options: IWorkbenchConstructionOptions) {
  function asMenuId(menu: Menu): MenuId {
    switch (menu) {
      case Menu.CommandPalette:
        return MenuId.CommandPalette
      case Menu.StatusBarWindowIndicatorMenu:
        return MenuId.StatusBarWindowIndicatorMenu
    }
  }

  if (Array.isArray(options.commands)) {
    for (const command of options.commands) {
      CommandsRegistry.registerCommand(command.id, (_accessor, ...args) => {
        // we currently only pass on the arguments but not the accessor
        // to the command to reduce our exposure of internal API.
        return command.handler(...args)
      })

      // Commands with labels appear in the command palette
      if (command.label) {
        for (const menu of asArray(command.menu ?? Menu.CommandPalette)) {
          MenuRegistry.appendMenuItem(asMenuId(menu), {
            command: { id: command.id, title: command.label }
          })
        }
      }
    }
  }
}

export async function initialize(
  overrides: IEditorOverrideServices,
  container: HTMLElement = document.body,
  configuration: IWorkbenchConstructionOptions = {},
  env?: EnvironmentOverride
): Promise<void> {
  checkServicesNotInitialized()

  mark('code/didLoadWorkbenchMain')
  await injectCss(container)
  registerCommands(configuration)
  initializeWorkbench(container, configuration, env)

  const productService: IProductService = mixin(
    { _serviceBrand: undefined, ...deprecatedProduct },
    configuration.productConfiguration
  )

  const instantiationService = StandaloneServices.initialize({
    [IProductService.toString()]: productService,
    ...getLayoutServiceOverride(), // Always override layout service to break cyclic dependency with ICodeEditorService
    ...getEnvironmentServiceOverride(),
    ...getExtensionsServiceOverride(),
    ...getFileServiceOverride(),
    ...getQuickAccessOverride(),
    ...getHostServiceOverride(),
    ...getBaseServiceOverride(),
    ...overrides
  })

  await startup(instantiationService)
}

export async function getService<T>(identifier: ServiceIdentifier<T>): Promise<T> {
  await waitServicesReady()
  return StandaloneServices.get(identifier)
}

export async function createInstance<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Ctor extends new (...args: any[]) => any,
  R extends InstanceType<Ctor>
>(ctor: Ctor, ...args: GetLeadingNonServiceArgs<ConstructorParameters<Ctor>>): Promise<R> {
  await waitServicesReady()
  return StandaloneServices.get(IInstantiationService).createInstance(ctor, ...args)
}

export function createInstanceSync<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Ctor extends new (...args: any[]) => any,
  R extends InstanceType<Ctor>
>(ctor: Ctor, ...args: GetLeadingNonServiceArgs<ConstructorParameters<Ctor>>): R {
  checkServicesReady()
  return StandaloneServices.get(IInstantiationService).createInstance(ctor, ...args)
}

/**
 * Equivalent to `StandaloneServices.withServices` except the callback is called when the services are ready, not just initialized
 */
export function withReadyServices(
  callback: (serviceAccessor: ServicesAccessor) => IDisposable
): IDisposable {
  if (serviceInitializedBarrier.isOpen()) {
    return StandaloneServices.get(IInstantiationService).invokeFunction(callback)
  }

  const disposable = new DisposableStore()

  const listener = disposable.add(
    serviceInitializedEmitter.event(() => {
      listener.dispose()
      disposable.add(StandaloneServices.get(IInstantiationService).invokeFunction(callback))
    })
  )

  return disposable
}

export const registerWorkbenchContribution = (
  id: string,
  contribution: (accessor: ServicesAccessor) => void,
  instantiation: WorkbenchContributionInstantiation
): void => {
  class Contribution implements IWorkbenchContribution {
    constructor(@IInstantiationService instantiationService: IInstantiationService) {
      instantiationService.invokeFunction(contribution)
    }
  }
  registerWorkbenchContribution2(id, Contribution, instantiation)
}

export { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'

// Export all services as monaco doesn't export them
export { StandaloneServices } from 'vs/editor/standalone/browser/standaloneServices'

export { ICommandService } from 'vs/platform/commands/common/commands.service'
export { INotificationService } from 'vs/platform/notification/common/notification.service'
export { IBulkEditService } from 'vs/editor/browser/services/bulkEditService.service'
export { ICodeEditorService } from 'vs/editor/browser/services/codeEditorService.service'
export { ILanguageService } from 'vs/editor/common/languages/language.service'
export { ILanguageConfigurationService } from 'vs/editor/common/languages/languageConfigurationRegistry.service'
export { IEditorWorkerService } from 'vs/editor/common/services/editorWorker.service'
export { ILanguageFeaturesService } from 'vs/editor/common/services/languageFeatures.service'
export { IModelService } from 'vs/editor/common/services/model.service'
export { ITextModelService } from 'vs/editor/common/services/resolverService.service'
export { IClipboardService } from 'vs/platform/clipboard/common/clipboardService.service'
export { IDialogService, IFileDialogService } from 'vs/platform/dialogs/common/dialogs.service'
export { IFileService } from 'vs/platform/files/common/files.service'
export { IBrowserResourceService } from 'vs/platform/files/common/browserResourceService.service'
export { IInstantiationService } from 'vs/platform/instantiation/common/instantiation'
export { IMarkerService } from 'vs/platform/markers/common/markers.service'
export { IOpenerService } from 'vs/platform/opener/common/opener.service'
export { IQuickInputService } from 'vs/platform/quickinput/common/quickInput.service'
export { ITelemetryService } from 'vs/platform/telemetry/common/telemetry.service'
export { IUriIdentityService } from 'vs/platform/uriIdentity/common/uriIdentity.service'
export { IBreadcrumbsService } from 'vs/workbench/browser/parts/editor/breadcrumbs.service'
export { IEditorGroupsService } from 'vs/workbench/services/editor/common/editorGroupsService.service'
export {
  GroupDirection,
  GroupOrientation,
  GroupLocation,
  GroupsArrangement,
  MergeGroupMode,
  GroupsOrder
} from 'vs/workbench/services/editor/common/editorGroupsService'
export type {
  IEditorGroup,
  IFindGroupScope,
  GroupLayoutArgument,
  EditorGroupLayout,
  IMergeGroupOptions,
  ICloseEditorOptions,
  ICloseEditorsFilter,
  ICloseAllEditorsOptions,
  IEditorReplacement,
  IEditorSideGroup
} from 'vs/workbench/services/editor/common/editorGroupsService'
export { CloseDirection, EditorsOrder } from 'vs/workbench/common/editor'
export type {
  IEditorPane,
  GroupIdentifier,
  EditorInputWithOptions,
  IEditorPartOptions,
  IEditorPartOptionsChangeEvent,
  IVisibleEditorPane,
  IEditorCloseEvent,
  IUntypedEditorInput,
  IEditorWillMoveEvent,
  IEditorWillOpenEvent,
  IMatchEditorOptions,
  IActiveEditorChangeEvent,
  IFindEditorOptions,
  IEditorControl
} from 'vs/workbench/common/editor'
export type {
  IEditorOptions,
  ITextEditorOptions,
  IResourceEditorInput
} from 'vs/platform/editor/common/editor'
export { EditorInput } from 'vs/workbench/common/editor/editorInput'
export type { IGroupModelChangeEvent } from 'vs/workbench/common/editor/editorGroupModel'
export { IEditorService } from 'vs/workbench/services/editor/common/editorService.service'
export { IEditorResolverService } from 'vs/workbench/services/editor/common/editorResolverService.service'
export { ITextEditorService } from 'vs/workbench/services/textfile/common/textEditorService.service'
export { IWorkbenchEnvironmentService } from 'vs/workbench/services/environment/common/environmentService.service'
export { IHostService } from 'vs/workbench/services/host/browser/host.service'
export { ILanguageStatusService } from 'vs/workbench/services/languageStatus/common/languageStatusService.service'
export { IPaneCompositePartService } from 'vs/workbench/services/panecomposite/browser/panecomposite.service'
export { IPathService } from 'vs/platform/path/common/pathService.service'
export { ITextFileService } from 'vs/workbench/services/textfile/common/textfiles.service'
export { IWorkingCopyFileService } from 'vs/workbench/services/workingCopy/common/workingCopyFileService.service'
export { IConfigurationService } from 'vs/platform/configuration/common/configuration.service'
export { IContextKeyService } from 'vs/platform/contextkey/common/contextkey.service'
export { IThemeService } from 'vs/platform/theme/common/themeService.service'
export { IWorkbenchThemeService } from 'vs/workbench/services/themes/common/workbenchThemeService.service'
export { ISnippetsService } from 'vs/workbench/contrib/snippets/browser/snippets.service'
export { IWorkspaceContextService } from 'vs/platform/workspace/common/workspace.service'
export { IStorageService } from 'vs/platform/storage/common/storage.service'
export { IAccessibilitySignalService } from 'vs/platform/accessibilitySignal/browser/accessibilitySignalService.service'
export { IDebugService } from 'vs/workbench/contrib/debug/common/debug.service'
export { ILoggerService } from 'vs/platform/log/common/log.service'
export { LogLevel } from 'vs/platform/log/common/log'
export { ILogService } from 'vs/platform/log/common/log.service'
export { IViewDescriptorService } from 'vs/workbench/common/views.service'
export { IViewsService } from 'vs/workbench/services/views/common/viewsService.service'
export { ILayoutService } from 'vs/platform/layout/browser/layoutService.service'
export { IPreferencesService } from 'vs/workbench/services/preferences/common/preferences.service'
export { IPreferencesSearchService } from 'vs/workbench/contrib/preferences/common/preferences.service'
export { IKeybindingEditingService } from 'vs/workbench/services/keybinding/common/keybindingEditing.service'
export { IOutputService } from 'vs/workbench/services/output/common/output.service'
export { IHistoryService } from 'vs/workbench/services/history/common/history.service'
export { GoFilter, GoScope } from 'vs/workbench/services/history/common/history'
export { IRemoteAgentService } from 'vs/workbench/services/remote/common/remoteAgentService.service'
export { IRemoteAuthorityResolverService } from 'vs/platform/remote/common/remoteAuthorityResolver.service'
export { IRemoteSocketFactoryService } from 'vs/platform/remote/common/remoteSocketFactoryService.service'
export { IFilesConfigurationService } from 'vs/workbench/services/filesConfiguration/common/filesConfigurationService.service'
export { ILabelService } from 'vs/platform/label/common/label.service'
export { IWorkbenchLayoutService } from 'vs/workbench/services/layout/browser/layoutService.service'
export { ILanguagePackService } from 'vs/platform/languagePacks/common/languagePacks.service'
export { ILocaleService } from 'vs/workbench/services/localization/common/locale.service'

// Export all Notification service parts
export { NoOpNotification, NoOpProgress } from 'vs/platform/notification/common/notification'
export {
  NotificationsFilter,
  NotificationPriority,
  NeverShowAgainScope
} from 'vs/platform/notification/common/notification'
export type {
  NotificationMessage,
  INotificationProperties,
  INeverShowAgainOptions,
  INotification,
  INotificationActions,
  INotificationProgress,
  INotificationProgressProperties,
  INotificationHandle,
  IPromptChoice,
  IPromptChoiceWithMenu,
  IPromptOptions,
  IStatusMessageOptions
} from 'vs/platform/notification/common/notification'

// Export all Dialog service parts
export type {
  IDialogArgs,
  DialogType,
  IDialogResult,
  IConfirmDialogArgs,
  IInputDialogArgs,
  IPromptDialogArgs,
  IBaseDialogOptions,
  ICheckbox,
  ICheckboxResult,
  IConfirmation,
  IConfirmationResult,
  IInput,
  IInputResult,
  IInputElement,
  IPrompt,
  IPromptResult,
  IPromptBaseButton,
  IPromptButton,
  IPromptCancelButton,
  IPromptResultWithCancel,
  IPromptWithCustomCancel,
  IPromptWithDefaultCancel
} from 'vs/platform/dialogs/common/dialogs'
export type {
  IDialogHandler,
  ICustomDialogOptions,
  ICustomDialogMarkdown
} from 'vs/platform/dialogs/common/dialogs'
export type { IMarkdownString, MarkdownStringTrustedOptions } from 'vs/base/common/htmlContent'
export { IActivityService } from 'vs/workbench/services/activity/common/activity.service'
export type { IBadge } from 'vs/workbench/services/activity/common/activity'
export { IHoverService } from 'vs/platform/hover/browser/hover.service'
export { IExplorerService } from 'vs/workbench/contrib/files/browser/files.service'
export { IStatusbarService } from 'vs/workbench/services/statusbar/browser/statusbar.service'
export { ITitleService } from 'vs/workbench/services/title/browser/titleService.service'
export { IBannerService } from 'vs/workbench/services/banner/browser/bannerService.service'
export {
  IWorkspaceTrustManagementService,
  IWorkspaceTrustRequestService,
  IWorkspaceTrustEnablementService
} from 'vs/platform/workspace/common/workspaceTrust.service'
export type { IWorkspaceTrustUriInfo } from 'vs/platform/workspace/common/workspaceTrust'
export { IKeybindingService } from 'vs/platform/keybinding/common/keybinding.service'
export { ISecretStorageService } from 'vs/platform/secrets/common/secrets.service'
export type { ISecretStorageProvider } from 'vs/platform/secrets/common/secrets'
export type { IProductConfiguration } from 'vs/base/common/product'

export { StorageScope, StorageTarget, Severity, IProductService, WorkbenchPhase }
export type {
  IAction,
  IConfigurationChangeEvent,
  ITextModelContentProvider,
  IColorTheme,
  IWorkbenchConstructionOptions,
  IEditorOverrideServices,
  WorkbenchContributionInstantiation,
  ILazyWorkbenchContributionInstantiation,
  IOnEditorWorkbenchContributionInstantiation,
  ServicesAccessor
}
export * from 'vs/workbench/browser/web.api'
export { ConfigurationTarget } from 'vs/platform/configuration/common/configuration'
export { IRemoteExplorerService } from 'vs/workbench/services/remote/common/remoteExplorerService.service'
export { ITunnelService } from 'vs/platform/tunnel/common/tunnel.service'

export { ITreeViewsDnDService } from 'vs/editor/common/services/treeViewsDndService.service'
export { IAccessibleViewService } from 'vs/platform/accessibility/browser/accessibleView.service'
export { IActionViewItemService } from 'vs/platform/actions/browser/actionViewItemService.service'
export { IExtensionHostDebugService } from 'vs/platform/debug/common/extensionHostDebug.service'
export { NullDiagnosticsService } from 'vs/platform/diagnostics/common/diagnostics'
export { IDiagnosticsService } from 'vs/platform/diagnostics/common/diagnostics.service'
export { IDownloadService } from 'vs/platform/download/common/download.service'
export { IEncryptionService } from 'vs/platform/encryption/common/encryptionService.service'
export { IEnvironmentService } from 'vs/platform/environment/common/environment.service'
export {
  IAllowedExtensionsService,
  IExtensionGalleryService,
  IExtensionTipsService,
  IGlobalExtensionEnablementService
} from 'vs/platform/extensionManagement/common/extensionManagement.service'
export { IExtensionStorageService } from 'vs/platform/extensionManagement/common/extensionStorage.service'
export { IExtensionsProfileScannerService } from 'vs/platform/extensionManagement/common/extensionsProfileScannerService.service'
export { IExtensionsScannerService } from 'vs/platform/extensionManagement/common/extensionsScannerService.service'
export { IExtensionRecommendationNotificationService } from 'vs/platform/extensionRecommendations/common/extensionRecommendations.service'
export { IExtensionResourceLoaderService } from 'vs/platform/extensionResourceLoader/common/extensionResourceLoader.service'
export { IBuiltinExtensionsScannerService } from 'vs/platform/extensions/common/extensions.service'
export { InstantiationType, registerSingleton } from 'vs/platform/instantiation/common/extensions'
export { IKeyboardLayoutService } from 'vs/platform/keyboardLayout/common/keyboardLayout.service'
export { NullPolicyService } from 'vs/platform/policy/common/policy'
export { IPolicyService } from 'vs/platform/policy/common/policy.service'
export { IRemoteExtensionsScannerService } from 'vs/platform/remote/common/remoteExtensionsScanner.service'
export { IRequestService } from 'vs/platform/request/common/request.service'
export { ISignService } from 'vs/platform/sign/common/sign.service'
export { ICustomEndpointTelemetryService } from 'vs/platform/telemetry/common/telemetry.service'
export { NullEndpointTelemetryService } from 'vs/platform/telemetry/common/telemetryUtils'
export { TerminalLocation } from 'vs/platform/terminal/common/terminal'
export { ITerminalLogService } from 'vs/platform/terminal/common/terminal.service'
export { State } from 'vs/platform/update/common/update'
export { IUpdateService } from 'vs/platform/update/common/update.service'
export { UriIdentityService } from 'vs/platform/uriIdentity/common/uriIdentityService'
export { IURLService } from 'vs/platform/url/common/url.service'
export { toUserDataProfile } from 'vs/platform/userDataProfile/common/userDataProfile'
export { IUserDataProfilesService } from 'vs/platform/userDataProfile/common/userDataProfile.service'
export { IUserDataProfileStorageService } from 'vs/platform/userDataProfile/common/userDataProfileStorageService.service'
export { IIgnoredExtensionsManagementService } from 'vs/platform/userDataSync/common/ignoredExtensions.service'
export {
  IUserDataAutoSyncService,
  IUserDataSyncEnablementService,
  IUserDataSyncLocalStoreService,
  IUserDataSyncLogService,
  IUserDataSyncResourceProviderService,
  IUserDataSyncService,
  IUserDataSyncStoreManagementService,
  IUserDataSyncStoreService,
  IUserDataSyncUtilService
} from 'vs/platform/userDataSync/common/userDataSync.service'
export { IUserDataSyncAccountService } from 'vs/platform/userDataSync/common/userDataSyncAccount.service'
export { IUserDataSyncMachinesService } from 'vs/platform/userDataSync/common/userDataSyncMachines.service'
export { ICanonicalUriService } from 'vs/platform/workspace/common/canonicalUri.service'
export { IEditSessionIdentityService } from 'vs/platform/workspace/common/editSessions.service'
export { WorkspaceTrustUriResponse } from 'vs/platform/workspace/common/workspaceTrust'
export { IWorkspacesService } from 'vs/platform/workspaces/common/workspaces.service'
export {
  type ExtensionStatusBarEntry,
  IExtensionStatusBarItemService,
  StatusBarUpdateKind
} from 'vs/workbench/api/browser/statusBarService'
export {
  DEFAULT_EDITOR_PART_OPTIONS,
  type IEditorGroupView
} from 'vs/workbench/browser/parts/editor/editor'
export {
  IChatAccessibilityService,
  IChatCodeBlockContextProviderService,
  IChatWidgetService,
  IQuickChatService
} from 'vs/workbench/contrib/chat/browser/chat.service'
export {
  IChatAgentNameService,
  IChatAgentService
} from 'vs/workbench/contrib/chat/common/participants/chatAgents.service'
export { ICodeMapperService } from 'vs/workbench/contrib/chat/common/editing/chatCodeMapperService.service'
export { IChatEditingService } from 'vs/workbench/contrib/chat/common/editing/chatEditingService.service'
export { IChatService } from 'vs/workbench/contrib/chat/common/chatService/chatService.service'
export { IChatSlashCommandService } from 'vs/workbench/contrib/chat/common/participants/chatSlashCommands.service'
export { IChatVariablesService } from 'vs/workbench/contrib/chat/common/attachments/chatVariables.service'
export { IChatWidgetHistoryService } from 'vs/workbench/contrib/chat/common/widget/chatWidgetHistoryService.service'
export { ILanguageModelIgnoredFilesService } from 'vs/workbench/contrib/chat/common/ignoredFiles.service'
export { ILanguageModelStatsService } from 'vs/workbench/contrib/chat/common/languageModelStats.service'
export { ILanguageModelToolsService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsService.service'
export { ILanguageModelsService } from 'vs/workbench/contrib/chat/common/languageModels.service'
export { ICommentService } from 'vs/workbench/contrib/comments/browser/commentService.service'
export { ICustomEditorService } from 'vs/workbench/contrib/customEditor/common/customEditor.service'
export { IDebugVisualizerService } from 'vs/workbench/contrib/debug/common/debugVisualizers.service'
export {
  IEditSessionsLogService,
  IEditSessionsStorageService
} from 'vs/workbench/contrib/editSessions/common/editSessions.service'
export { IExtensionsWorkbenchService } from 'vs/workbench/contrib/extensions/common/extensions.service'
export { IExternalUriOpenerService } from 'vs/workbench/contrib/externalUriOpener/common/externalUriOpenerService.service'
export { IInlineChatSessionService } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionService.service'
export { IInteractiveDocumentService } from 'vs/workbench/contrib/interactive/browser/interactiveDocumentService.service'
export { IInteractiveHistoryService } from 'vs/workbench/contrib/interactive/browser/interactiveHistoryService.service'
export { ITroubleshootIssueService } from 'vs/workbench/contrib/issue/browser/issueTroubleshoot.service'
export {
  IIssueFormService,
  IWorkbenchIssueService
} from 'vs/workbench/contrib/issue/common/issue.service'
export { IDefaultLogLevelsService } from 'vs/workbench/services/log/common/defaultLogLevels.service'
export { IMultiDiffSourceResolverService } from 'vs/workbench/contrib/multiDiffEditor/browser/multiDiffSourceResolverService.service'
export { INotebookOriginalCellModelFactory } from 'vs/workbench/contrib/notebook/browser/diff/inlineDiff/notebookOriginalCellModelFactory.service'
export { INotebookOriginalModelReferenceFactory } from 'vs/workbench/contrib/notebook/browser/diff/inlineDiff/notebookOriginalModelRefFactory.service'
export { INotebookEditorService } from 'vs/workbench/contrib/notebook/browser/services/notebookEditorService.service'
export { INotebookCellStatusBarService } from 'vs/workbench/contrib/notebook/common/notebookCellStatusBarService.service'
export { INotebookEditorModelResolverService } from 'vs/workbench/contrib/notebook/common/notebookEditorModelResolverService.service'
export { INotebookExecutionService } from 'vs/workbench/contrib/notebook/common/notebookExecutionService.service'
export { INotebookExecutionStateService } from 'vs/workbench/contrib/notebook/common/notebookExecutionStateService.service'
export {
  INotebookKernelHistoryService,
  INotebookKernelService
} from 'vs/workbench/contrib/notebook/common/notebookKernelService.service'
export { INotebookKeymapService } from 'vs/workbench/contrib/notebook/common/notebookKeymapService.service'
export { INotebookLoggingService } from 'vs/workbench/contrib/notebook/common/notebookLoggingService.service'
export { INotebookRendererMessagingService } from 'vs/workbench/contrib/notebook/common/notebookRendererMessagingService.service'
export { INotebookService } from 'vs/workbench/contrib/notebook/common/notebookService.service'
export { INotebookEditorWorkerService } from 'vs/workbench/contrib/notebook/common/services/notebookWorkerService.service'
export { IQuickDiffModelService } from 'vs/workbench/contrib/scm/browser/quickDiffModel.service'
export { IQuickDiffService } from 'vs/workbench/contrib/scm/common/quickDiff.service'
export { ISCMService, ISCMViewService } from 'vs/workbench/contrib/scm/common/scm.service'
export { IReplaceService } from 'vs/workbench/contrib/search/browser/replace.service'
export { ISearchViewModelWorkbenchService } from 'vs/workbench/contrib/search/browser/searchTreeModel/searchViewModelWorkbenchService.service'
export { INotebookSearchService } from 'vs/workbench/contrib/search/common/notebookSearch.service'
export { ISearchHistoryService } from 'vs/workbench/contrib/search/common/searchHistoryService.service'
export { IShareService } from 'vs/workbench/contrib/share/common/share.service'
export { ISpeechService } from 'vs/workbench/contrib/speech/common/speechService.service'
export { NoOpWorkspaceTagsService } from 'vs/workbench/contrib/tags/browser/workspaceTagsService'
export { IWorkspaceTagsService } from 'vs/workbench/contrib/tags/common/workspaceTags.service'
export { ITaskService } from 'vs/workbench/contrib/tasks/common/taskService.service'
export {
  ITerminalConfigurationService,
  ITerminalEditorService,
  ITerminalGroupService,
  ITerminalInstanceService,
  ITerminalService
} from 'vs/workbench/contrib/terminal/browser/terminal.service'
export { IEnvironmentVariableService } from 'vs/workbench/contrib/terminal/common/environmentVariable.service'
export {
  ITerminalProfileResolverService,
  ITerminalProfileService
} from 'vs/workbench/contrib/terminal/common/terminal.service'
export { ITerminalContributionService } from 'vs/workbench/contrib/terminal/common/terminalExtensionPoints.service'
export { ITerminalLinkProviderService } from 'vs/workbench/contrib/terminalContrib/links/browser/links.service'
export { ITerminalQuickFixService } from 'vs/workbench/contrib/terminalContrib/quickFix/browser/quickFix.service'
export { ITerminalCompletionService } from 'vs/workbench/contrib/terminalContrib/suggest/browser/terminalCompletionService.service'
export { ITestCoverageService } from 'vs/workbench/contrib/testing/common/testCoverageService.service'
export { ITestExplorerFilterState } from 'vs/workbench/contrib/testing/common/testExplorerFilterState.service'
export { ITestProfileService } from 'vs/workbench/contrib/testing/common/testProfileService.service'
export { ITestResultService } from 'vs/workbench/contrib/testing/common/testResultService.service'
export { ITestResultStorage } from 'vs/workbench/contrib/testing/common/testResultStorage.service'
export { ITestService } from 'vs/workbench/contrib/testing/common/testService.service'
export { ITestingContinuousRunService } from 'vs/workbench/contrib/testing/common/testingContinuousRunService.service'
export { ITestingDecorationsService } from 'vs/workbench/contrib/testing/common/testingDecorations.service'
export { ITestingPeekOpener } from 'vs/workbench/contrib/testing/common/testingPeekOpener.service'
export { ITimelineService } from 'vs/workbench/contrib/timeline/common/timeline.service'
export { ITrustedDomainService } from 'vs/workbench/contrib/url/common/trustedDomainService.service'
export { IWebviewService } from 'vs/workbench/contrib/webview/browser/webview.service'
export { IWebviewWorkbenchService } from 'vs/workbench/contrib/webviewPanel/browser/webviewWorkbenchService.service'
export { IWebviewViewService } from 'vs/workbench/contrib/webviewView/browser/webviewViewService.service'
export { IWalkthroughsService } from 'vs/workbench/contrib/welcomeGettingStarted/browser/gettingStartedService.service'
export { IAccessibleViewInformationService } from 'vs/workbench/services/accessibility/common/accessibleViewInformationService.service'
export { IAiEmbeddingVectorService } from 'vs/workbench/services/aiEmbeddingVector/common/aiEmbeddingVectorService.service'
export { IAiRelatedInformationService } from 'vs/workbench/services/aiRelatedInformation/common/aiRelatedInformation.service'
export { IWorkbenchAssignmentService } from 'vs/workbench/services/assignment/common/assignmentService.service'
export { IAuthenticationAccessService } from 'vs/workbench/services/authentication/browser/authenticationAccessService.service'
export { IAuthenticationUsageService } from 'vs/workbench/services/authentication/browser/authenticationUsageService.service'
export {
  IAuthenticationExtensionsService,
  IAuthenticationService
} from 'vs/workbench/services/authentication/common/authentication.service'
export { IAuxiliaryWindowService } from 'vs/workbench/services/auxiliaryWindow/browser/auxiliaryWindowService.service'
export { IJSONEditingService } from 'vs/workbench/services/configuration/common/jsonEditing.service'
export { IConfigurationResolverService } from 'vs/workbench/services/configurationResolver/common/configurationResolver.service'
export { IDecorationsService } from 'vs/workbench/services/decorations/common/decorations.service'
export { ICustomEditorLabelService } from 'vs/workbench/services/editor/common/customEditorLabelService.service'
export { IEditorPaneService } from 'vs/workbench/services/editor/common/editorPaneService.service'
export { IExtensionBisectService } from 'vs/workbench/services/extensionManagement/browser/extensionBisect.service'
export { IExtensionFeaturesManagementService } from 'vs/workbench/services/extensionManagement/common/extensionFeatures.service'
export {
  IExtensionManagementServerService,
  IWebExtensionsScannerService,
  IWorkbenchExtensionEnablementService,
  IWorkbenchExtensionManagementService
} from 'vs/workbench/services/extensionManagement/common/extensionManagement.service'
export {
  IExtensionIgnoredRecommendationsService,
  IExtensionRecommendationsService
} from 'vs/workbench/services/extensionRecommendations/common/extensionRecommendations.service'
export { IWorkspaceExtensionsConfigService } from 'vs/workbench/services/extensionRecommendations/common/workspaceExtensionsConfig.service'
export { IExtensionUrlHandler } from 'vs/workbench/services/extensions/browser/extensionUrlHandler.service'
export { IExtensionManifestPropertiesService } from 'vs/workbench/services/extensions/common/extensionManifestPropertiesService.service'
export { NullExtensionService } from 'vs/workbench/services/extensions/common/extensions'
export { IExtensionService } from 'vs/workbench/services/extensions/common/extensions.service'
export { IElevatedFileService } from 'vs/workbench/services/files/common/elevatedFileService.service'
export { IIntegrityService } from 'vs/workbench/services/integrity/common/integrity.service'
export { FallbackKeyboardMapper } from 'vs/workbench/services/keybinding/common/fallbackKeyboardMapper'
export { ILanguageDetectionService } from 'vs/workbench/services/languageDetection/common/languageDetectionWorkerService.service'
export { ILifecycleService } from 'vs/workbench/services/lifecycle/common/lifecycle.service'
export { IActiveLanguagePackService } from 'vs/workbench/services/localization/common/locale.service'
export { INotebookDocumentService } from 'vs/workbench/services/notebook/common/notebookDocumentService.service'
export { IOutlineService } from 'vs/workbench/services/outline/browser/outline.service'
export { ISearchService } from 'vs/workbench/services/search/common/search.service'
export { IEmbedderTerminalService } from 'vs/workbench/services/terminal/common/embedderTerminalService.service'
export { ITextMateTokenizationService } from 'vs/workbench/services/textMate/browser/textMateTokenizationFeature.service'
export { IHostColorSchemeService } from 'vs/workbench/services/themes/common/hostColorSchemeService.service'
export { ITimerService } from 'vs/workbench/services/timer/browser/timerService.service'
export { IUntitledTextEditorService } from 'vs/workbench/services/untitled/common/untitledTextEditorService.service'
export { IUserActivityService } from 'vs/workbench/services/userActivity/common/userActivityService.service'
export { IUserDataInitializationService } from 'vs/workbench/services/userData/browser/userDataInit.service'
export { IRemoteUserDataProfilesService } from 'vs/workbench/services/userDataProfile/common/remoteUserDataProfiles.service'
export {
  IUserDataProfileImportExportService,
  IUserDataProfileManagementService,
  IUserDataProfileService
} from 'vs/workbench/services/userDataProfile/common/userDataProfile.service'
export { UserDataProfileService } from 'vs/workbench/services/userDataProfile/common/userDataProfileService'
export { AccountStatus } from 'vs/workbench/services/userDataSync/common/userDataSync'
export { IUserDataSyncWorkbenchService } from 'vs/workbench/services/userDataSync/common/userDataSync.service'
export { IWorkingCopyBackupService } from 'vs/workbench/services/workingCopy/common/workingCopyBackup.service'
export { IWorkingCopyEditorService } from 'vs/workbench/services/workingCopy/common/workingCopyEditorService.service'
export { IWorkingCopyHistoryService } from 'vs/workbench/services/workingCopy/common/workingCopyHistory.service'
export { IWorkingCopyService } from 'vs/workbench/services/workingCopy/common/workingCopyService.service'
export { IWorkspaceEditingService } from 'vs/workbench/services/workspaces/common/workspaceEditing.service'
export { IWorkspaceIdentityService } from 'vs/workbench/services/workspaces/common/workspaceIdentityService.service'
export { IChatMarkdownAnchorService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatMarkdownAnchorService.service'
export { getBuiltInExtensionTranslationsUris, getExtensionIdProvidingCurrentLocale } from './l10n'
export { unsupported } from './tools'
export { IChatEntitlementService } from 'vs/workbench/services/chat/common/chatEntitlementService.service'
export { IPromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsService.service'
export { ISuggestMemoryService } from 'vs/editor/contrib/suggest/browser/suggestMemory.service'
export { LanguageConfigurationService } from 'vs/editor/common/languages/languageConfigurationRegistry'
export { ISemanticTokensStylingService } from 'vs/editor/common/services/semanticTokensStyling.service'
export { ILanguageFeatureDebounceService } from 'vs/editor/common/services/languageFeatureDebounce.service'
export { IDiffProviderFactoryService } from 'vs/editor/browser/widget/diffEditor/diffProviderFactoryService.service'
export { IOutlineModelService } from 'vs/editor/contrib/documentSymbols/browser/outlineModel.service'
export { IMarkerNavigationService } from 'vs/editor/contrib/gotoError/browser/markerNavigationService.service'
export { ICodeLensCache } from 'vs/editor/contrib/codelens/browser/codeLensCache.service'
export { IInlayHintsCache } from 'vs/editor/contrib/inlayHints/browser/inlayHintsController.service'
export { ISymbolNavigationService } from 'vs/editor/contrib/gotoSymbol/browser/symbolNavigation.service'
export { IEditorCancellationTokens } from 'vs/editor/contrib/editorState/browser/keybindingCancellation.service'
export { IPeekViewService } from 'vs/editor/contrib/peekView/browser/peekView.service'
export { IUndoRedoService } from 'vs/platform/undoRedo/common/undoRedo.service'
export { IActionWidgetService } from 'vs/platform/actionWidget/browser/actionWidget.service'
export {
  IMcpElicitationService,
  IMcpSamplingService,
  IMcpService,
  IMcpWorkbenchService
} from 'vs/workbench/contrib/mcp/common/mcpTypes.service'
export { IMcpResourceScannerService } from 'vs/platform/mcp/common/mcpResourceScannerService.service'
export { IMcpRegistry } from 'vs/workbench/contrib/mcp/common/mcpRegistryTypes.service'
export { IExtensionGalleryManifestService } from 'vs/platform/extensionManagement/common/extensionGalleryManifest.service'
export {
  ISharedWebContentExtractorService,
  IWebContentExtractorService
} from 'vs/platform/webContentExtractor/common/webContentExtractor.service'
export { IDefaultAccountService } from 'vs/platform/defaultAccount/common/defaultAccount.service'
export { IChatTransferService } from 'vs/workbench/contrib/chat/common/model/chatTransferService.service'
export { IChatStatusItemService } from 'vs/workbench/contrib/chat/browser/chatStatus/chatStatusItemService.service'
export { IAiSettingsSearchService } from 'vscode/src/vs/workbench/services/aiSettingsSearch/common/aiSettingsSearch.service'
export { IDynamicAuthenticationProviderStorageService } from 'vs/workbench/services/authentication/common/dynamicAuthenticationProviderStorage.service'
export { IAuthenticationMcpService } from 'vs/workbench/services/authentication/browser/authenticationMcpService.service'
export { IAuthenticationMcpAccessService } from 'vs/workbench/services/authentication/browser/authenticationMcpAccessService.service'
export { IAuthenticationMcpUsageService } from 'vs/workbench/services/authentication/browser/authenticationMcpUsageService.service'
export { IChatContextPickService } from 'vs/workbench/contrib/chat/browser/attachments/chatContextPickService.service'
export {
  IMcpGalleryService,
  IMcpManagementService
} from 'vs/platform/mcp/common/mcpManagement.service'
export { ITreeSitterThemeService } from 'vs/editor/common/services/treeSitter/treeSitterThemeService.service'
export { ITreeSitterLibraryService } from 'vs/editor/common/services/treeSitter/treeSitterLibraryService.service'
export { IChatAttachmentResolveService } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentResolveService.service'
export { IRemoteCodingAgentsService } from 'vs/workbench/contrib/remoteCodingAgents/common/remoteCodingAgentsService.service'
export { IAuthenticationQueryService } from 'vs/workbench/services/authentication/common/authenticationQuery.service'
export { IWorkbenchMcpManagementService } from 'vs/workbench/services/mcp/common/mcpWorkbenchManagementService.service'

export { IChatLayoutService } from 'vs/workbench/contrib/chat/common/widget/chatLayoutService.service'
export { IAiEditTelemetryService } from 'vs/workbench/contrib/editTelemetry/browser/telemetry/aiEditTelemetry/aiEditTelemetryService.service'
export { IInlineCompletionsUnificationService } from 'vs/workbench/services/inlineCompletions/common/inlineCompletionsUnification.service'
export { IMcpGalleryManifestService } from 'vs/platform/mcp/common/mcpGalleryManifest.service'
export { IDataChannelService } from 'vs/platform/dataChannel/common/dataChannel.service'
export { IProgressService } from 'vs/platform/progress/common/progress.service'
export { IMarkdownRendererService } from 'vs/platform/markdown/browser/markdownRenderer.service'
export { IChatContextService } from 'vs/workbench/contrib/chat/browser/contextContrib/chatContextService.service'
export { ILanguageModelToolsConfirmationService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsConfirmationService.service'
export { IRandomService } from 'vs/workbench/contrib/editTelemetry/browser/randomService.service'
export { ISCMRepositorySelectionMode } from 'vs/workbench/contrib/scm/common/scm'
export { IAgentSessionsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsService.service'
export { IUserAttentionService } from 'vs/workbench/services/userAttention/common/userAttentionService.service'
export type { IAgentSessionsModel } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsModel'
export { ICodeCompareModelService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatTextEditContentPart.service'
export { IUserInteractionService } from 'vs/platform/userInteraction/browser/userInteractionService.service'
export { IMeteredConnectionService } from 'vs/platform/meteredConnection/common/meteredConnection.service'
export { IChatAttachmentWidgetRegistry } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentWidgetRegistry.service'
export { IAICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/common/aiCustomizationWorkspaceService.service'
export { IChatDebugService } from 'vs/workbench/contrib/chat/common/chatDebugService.service'
export { IAgentPluginRepositoryService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginRepositoryService.service'
export { IAgentPluginService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service'
export { IPluginInstallService } from 'vs/workbench/contrib/chat/common/plugins/pluginInstallService.service'
export { IPluginMarketplaceService } from 'vs/workbench/contrib/chat/common/plugins/pluginMarketplaceService.service'
export { IGitService } from 'vs/workbench/contrib/git/common/gitService.service'
export { IWorkbenchMcpGatewayService } from 'vs/workbench/contrib/mcp/common/mcpGatewayService.service'
export { IMcpSandboxService } from 'vs/workbench/contrib/mcp/common/mcpSandboxService.service'
export { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service'
export { IAgentHostService } from 'vs/platform/agentHost/common/agentService.service'
export { IAgentHostConnectionsService } from 'vs/platform/agentHost/common/agentHostConnectionsService.service'
export { IAgentHostEnablementService } from 'vs/platform/agentHost/common/agentHostEnablementService.service'
export {
  IFileManagedSettingsService,
  IManagedSettingsService,
  INativeManagedSettingsService
} from 'vs/platform/policy/common/copilotManagedSettings.service'
export { IAccountPolicyGateService } from 'vs/workbench/services/policies/common/accountPolicyService.service'
export { IRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.service'
export { ISSHRemoteAgentHostService } from 'vs/platform/agentHost/common/sshRemoteAgentHost.service'
export { IAgentNetworkFilterService } from 'vs/platform/networkFilter/common/networkFilterService.service.js'
export { ITerminalSandboxService } from 'vs/platform/sandbox/common/terminalSandboxService.service.js'
export { IAgentHostSessionWorkingDirectoryResolver } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectoryResolver.service'
export { IAgentHostNewSessionFolderService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostNewSessionFolderService.service'
export { IAgentHostToolSetEnablementService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostToolSetEnablementService.service'
export { IPluginGitService } from 'vs/workbench/contrib/chat/common/plugins/pluginGitService.service.js'
export { IAgentHostTerminalService } from 'vs/workbench/contrib/terminal/browser/agentHostTerminalService.service.js'
export { IChatResponseFileChangesService } from 'vs/workbench/contrib/chat/browser/chatResponseFileChangesService.service'
export { IMicCaptureService } from 'vs/workbench/contrib/chat/browser/voiceClient/micCaptureService.service'
export { ITtsPlaybackService } from 'vs/workbench/contrib/chat/browser/voiceClient/ttsPlaybackService.service'
export { IVoiceSessionController } from 'vs/workbench/contrib/chat/browser/voiceClient/voiceSessionController.service'
export { IVoiceToolDispatchService } from 'vs/workbench/contrib/chat/browser/voiceClient/voiceToolDispatchService.service'
export { IVoiceClientService } from 'vs/workbench/contrib/chat/common/voiceClient/voiceClientService.service'
export { IVoicePlaybackService } from 'vs/workbench/contrib/chat/common/voicePlaybackService.service'
export { IVoiceTranscriptStore } from 'vs/workbench/contrib/agentsVoice/common/voiceTranscriptStore.service'
export { IAgentsVoiceWindowService } from 'vs/workbench/contrib/agentsVoice/common/agentsVoice.service'
export { IOnboardingService } from 'vs/workbench/contrib/welcomeOnboarding/common/onboardingService.service.js'
export { IOnboardingScenarioService } from 'vs/workbench/contrib/onboarding/common/onboardingScenarioService.service'
export { IAgentHostImportConversationStore } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostImportConversationStore.service'
export { IAgentHostProtectedResourcesService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostProtectedResourcesService.service'
export { IAgentHostSessionWorkingDirectorySynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectorySynchronizer.service'
export { IAgentHostShellInitSynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostShellInitSynchronizer.service'
export { IAgentSdkSetupService } from 'vs/workbench/services/agentHost/browser/agentSdkSetupService.service'
export { ICodexAccountService } from 'vs/workbench/services/agentHost/browser/codexAccountService.service'
export { IChatInputNoticeHubService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNoticeHub.service'
export { IChatModelFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatModelFeedbackSurveyService.service'
export { IChatPasteTargetService } from 'vs/workbench/contrib/chat/browser/chat.service'
export { IChatPetService } from 'vs/workbench/contrib/chat/browser/chatPetService.service'
export { IChatPetWidgetService } from 'vs/workbench/contrib/chat/browser/widget/chatPetWidgetService.service'
export { IChatRequestOriginService } from 'vs/workbench/contrib/chat/common/chatRequestOrigin.service'
export { IChatSideChatService } from 'vs/workbench/contrib/chat/common/chatSideChatService.service'
export { IChatSpeechToTextService } from 'vs/workbench/contrib/chat/browser/speechToText/chatSpeechToTextService.service'
export { IChatSubmitRequestHandlerService } from 'vs/workbench/contrib/chat/browser/chatSubmitRequestHandlerService.service'
export { ICustomizationMigrationService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationService.service'
export { IDictationOnboardingService } from 'vs/workbench/contrib/chat/browser/speechToText/dictationOnboarding.service'
export { IDiffEditorCommandsService } from 'vs/workbench/browser/parts/editor/diffEditorCommandsService.service'
export { IInlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver.service'
export { ILinkPresentationService } from 'vs/platform/dataChannel/common/dataChannel.service'
export { ILocalTranscriptionService } from 'vs/platform/localTranscription/common/localTranscription.service'
export { IRemoteTunnelService } from 'vs/platform/remoteTunnel/common/remoteTunnel.service'
export { ISessionChatPillVisibilityService } from 'vs/workbench/contrib/chat/common/sessionChatPills.service'
export { ISessionSummaryHoverService } from 'vs/workbench/contrib/chat/browser/agentSessions/sessionSummaryHoverService.service'
export { ITerminalChatSessionResolver } from 'vs/workbench/contrib/terminalContrib/chat/browser/terminalChatSessionResolver.service'
export { IVoiceCodeTranscriptionClient } from 'vs/workbench/contrib/chat/browser/speechToText/voiceCodeTranscriptionClient.service'
export { IVoiceInputModeService } from 'vs/workbench/contrib/chat/browser/voiceInputMode/voiceInputMode.service'
export { IVoiceModeOnboardingService } from 'vs/workbench/contrib/agentsVoice/browser/voiceModeOnboarding.service'
export { IWorkspaceFolderLabelService } from 'vs/workbench/services/workspaces/common/workspaceFolderLabelService.service'
export { IAgentHostFileSystemService } from 'vs/workbench/services/agentHost/common/agentHostFileSystemService.service'
export { IAgentHostUntitledProvisionalSessionService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostUntitledProvisionalSessionService.service'
export { IChatOutputPartStateCache } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatOutputPartStateCache.service'
export { IAgentHostDebugLogsExportService } from 'vs/workbench/contrib/chat/browser/actions/exportAgentHostDebugLogsAction.service'
export { IRecordingService } from 'vs/workbench/contrib/issue/browser/recordingService.service'
export { IGitHubUploadService } from 'vs/workbench/contrib/issue/browser/githubUploadService.service'
export { IChatGoalSummaryService } from 'vs/workbench/contrib/chat/browser/chatGoalSummaryService.service'
export { IAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService.service'
export { IAgentHostActiveClientService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostActiveClientService.service'
export { IAgentEditorCommentsBridge } from 'vs/workbench/services/agentEditorComments/common/agentEditorComments.service'
export { IAgentHostByokLmHandler } from 'vs/platform/agentHost/common/agentHostByokLm.service'
export {
  ICloudSandboxAgentHostService,
  ICloudSandboxApiService
} from 'vs/platform/agentHost/common/cloudSandboxAgentHost.service'
export { IRemoteAgentHostLocationPreferenceService } from 'vs/platform/agentHost/common/remoteAgentHostLocationPreference.service'
export { ITunnelAgentHostService } from 'vs/platform/agentHost/common/tunnelAgentHost.service'
export { IChatDashboardService } from 'vs/sessions/browser/chatDashboardService.service'
export { IMobileVisualViewport } from 'vs/sessions/browser/parts/mobile/mobileVisualViewport.service'
export { ISessionsSetUpService } from 'vs/sessions/browser/sessionsSetUpService.service'
export { IDevContainerAgentHostService } from 'vs/workbench/contrib/sessions/common/devContainerAgentHostService.service'
export { IAgentFeedbackService } from 'vs/workbench/contrib/sessions/browser/agentFeedback.service'
export { IAquariumService } from 'vs/workbench/contrib/sessions/browser/aquarium.service'
export { IChangesViewService } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
export { ISessionChangesService } from 'vs/workbench/services/sessions/common/sessionChangesService.service'
export { ISessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService.service'
export { INewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice.service'
export { INewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService.service'
export { ISessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge.service'
export { ISessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug.service'
export { ISessionTaskRunnerRegistry } from 'vs/sessions/contrib/chat/browser/sessionTaskRunner.service'
export { ISessionsTasksService } from 'vs/sessions/contrib/chat/browser/sessionsTasksService.service'
export { ICodeReviewService } from 'vs/workbench/contrib/sessions/browser/codeReviewService.service'
export { IDiffEditorOptionsService } from 'vs/workbench/services/editor/common/diffEditorOptionsService.service'
export { IGitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService.service'
export { IPullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache.service'
export { ICloudSandboxTelemetryService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/cloudSandboxTelemetry.service'
export { IRemoteAgentHostConnectionCustomizationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostConnectionCustomization.service'
export { IAgentHostFilterService } from 'vs/workbench/contrib/sessions/common/agentHostFilter.service'
export { ISessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService.service'
export { IChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chatViewFactory.service'
export { ICustomViewGridPartService } from 'vs/sessions/services/customView/browser/customViewGridPartService.service'
export { ICustomViewService } from 'vs/workbench/contrib/sessions/browser/customView.service'
export { ISessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService.service'
export { ISessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService.service'
export { ISessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService.service'
export { ISessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService.service'
export { ISessionsPartService } from 'vs/workbench/services/sessions/browser/sessionsPartService.service'
export { ISessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService.service'
export { ISessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService.service'
export { ISessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService.service'
export { ISessionsWindowUsageService } from 'vs/sessions/services/sessions/browser/sessionsWindowUsageService.service'
export { ISessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache.service'
export { ISessionsManagementService } from 'vs/workbench/contrib/sessions/common/sessionsManagement.service'
export { IAutomationDialogService } from 'vs/workbench/contrib/chat/common/automations/automationDialogService.service'
export { IAutomationRunner } from 'vs/workbench/contrib/chat/common/automations/automationRunner.service'
export { IAutomationService } from 'vs/workbench/contrib/chat/common/automations/automationService.service'
export { IAgentWorkbenchLayoutService } from 'vs/sessions/browser/workbench.service'
export { IAICustomizationItemsModel } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationItemsModel.service'
export { ISessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService.service'
export { ISessionEditorWorkingSetService } from 'vs/sessions/contrib/layout/common/sessionEditorWorkingSet.service'
export { IConnectionDiagnosticsService } from 'vs/workbench/contrib/sessions/providers/remoteAgentHost/browser/connectionDiagnostics.service'
export { IRemoteSessionService } from 'vs/sessions/contrib/remoteSessions/common/remoteSessions.service'
export { IRemoteSessionChatService } from 'vs/sessions/contrib/remoteSessions/browser/remoteSessionChatService.service'
export { ISessionComparisonViewService } from 'vs/sessions/contrib/sessionComparison/browser/sessionComparisonViewService.service'
export { IAICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount.service'
export { IMcpWorkspaceInstallTargetService } from 'vs/workbench/services/mcp/common/mcpWorkspaceInstallTargetService.service'
export { ISessionComparisonService } from 'vs/workbench/contrib/sessions/common/sessionComparison.service'
export { IPlatformCustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/platformCustomizationMarketplaceService.service'
export { ICustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/customizationMarketplaceService.service'
export { ICopilotConnectorsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotConnectorsService.service'
export { ICustomizationMarketplaceInstallService } from 'vs/workbench/contrib/chat/common/customizationMarketplaceInstallService.service'
export { IChatTerminalOutputTextModelService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/chatTerminalOutputTextModelContentProvider.service'
export { IChatHarnessSwitchFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatHarnessSwitchFeedbackSurveyService.service'
export { IAgentPluginEnablementService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service'
export { ICustomizationMigrationTelemetryService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationTelemetryService.service'
export { ICustomizationsTelemetryService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationsTelemetryService.service'
export { IChatMicrosoftSignInProbeService } from 'vs/workbench/contrib/chat/browser/chatSetup/chatSetupMicrosoftProbe.service'
export { IChatUserInteractionOTelService } from 'vs/workbench/contrib/chat/browser/chatUserInteractionOTel.service'
export { ICloudSandboxModelCatalogService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/cloudSandboxModels.service'
export {
  IMissionControlEnvironmentService,
  IMissionControlSharingService
} from 'vs/platform/agentHost/common/missionControlEnvironment.service'
export { IRemoteAgentHostAuthenticationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostAuthentication.service'
export { IMcpCopilotGlobalConfigurationService } from 'vs/workbench/contrib/mcp/common/mcpCopilotGlobalConfigurationService.service'
export { IOnboardingTryoutService } from 'vs/workbench/contrib/onboarding/common/onboardingTryout.service'
export { ICodexContinuationService } from 'vs/workbench/services/agentHost/browser/codexContinuationService.service'
export { IExperimentalSettingsService } from 'vs/workbench/services/configuration/common/experimentalSettings.service'
export { IManagedSettingsPresentationService } from 'vs/workbench/services/configuration/common/managedSettingsPresentation.service'
export { IWorkbenchGitHubService } from 'vs/workbench/services/github/common/githubService.service'
export { IManagedSettingsUpdateService } from 'vs/workbench/services/policies/common/managedSettingsUpdate.service'
export { IAgentHostAdvertisedAuthenticationResolver } from 'vs/platform/agentHost/common/agentHostAdvertisedAuthentication.service'
export { IAgentHostMcpAppToolsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostMcpAppToolsService.service'
export { IAgentHostMcpOAuthMetadataService } from 'vs/platform/agentHost/common/agentHostMcpOAuthMetadataService.service'
export { IAgentHostPolicyContinuationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
export { IArtifactIntegrationRegistry } from 'vs/platform/artifactIntegrations/common/artifactIntegrationRegistry.service'
export { IChatOpenDiagnosticsService } from 'vs/workbench/contrib/chat/common/chatOpenDiagnosticsService.service'
export { IChatSessionReviewPreferencesService } from 'vs/workbench/contrib/chat/common/editing/chatSessionReviewPreferences.service'
export { IChatThinkingTitleService } from 'vs/workbench/contrib/chat/common/chatThinkingTitleService.service'
export { IChatUtilityModelService } from 'vs/workbench/contrib/chat/common/chatUtilityModelService.service'
export { IComputerUseSetupService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/computerUseSetup.service'
export { ICopilotExtensionsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotExtensionsService.service'
export { ICopilotHomeService } from 'vs/platform/environment/common/copilotHome.service'
export { ILocalModelService } from 'vs/workbench/services/agentHost/common/localModelService.service'
export { IAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
export { ICloudSandboxDraftPreparationService } from 'vs/platform/agentHost/common/cloudSandboxAgentHost.service'
export { IMissionControlAvailabilityService } from 'vs/platform/agentHost/common/missionControlEnvironment.service'
export { IGetStartedChecklistService } from 'vs/sessions/contrib/getStarted/browser/getStartedChecklistService.service'
export { IPinnedCanvasService } from 'vs/workbench/contrib/sessions/browser/pinnedCanvases.service'
export { ISessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService.service'
export { IWindowCanvasService } from 'vs/workbench/contrib/sessions/browser/windowCanvas.service'
export { IWorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService.service'
export { IGitHubCredentialBroker } from 'vs/platform/github/common/remote/ipc.service'
export { IAgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions.service'
export { IAgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver.service'
export { IAgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService.service'
export { IAgentHostWorktreeLocationsCache } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeFolderChoices.service'
export { IAgentHostWorktreeSendChoiceService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeSendChoice.service'
export { IAgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame.service'
export { IAgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart.service'
export { IAgentsViewProvidersService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsViewProviders.service'
export { IChangesEditorScope } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
export { IChatEditPresentationService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatEditPresentation.service'
export { IChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener.service'
export { IChatUserImageAttachmentService } from 'vs/workbench/contrib/chat/browser/attachments/chatUserImageAttachments.service'
export { IChatViewHostService } from 'vs/workbench/contrib/chat/browser/chatViewHost.service'
export { IChatViewSessionsListService } from 'vs/workbench/contrib/chat/common/chatViewSessionsListService.service'
export { IChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindow.service'
export { IChatWindowTerminalsService } from 'vs/sessions/contrib/terminal/browser/chatWindowTerminals.service'
export { ICustomizationInstallationConfigurationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/customizationInstallationConfigurationService.service'
export { IEditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution.service'
export { IEditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders.service'
export { IEditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter.service'
export { IEditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime.service'
export { IEditorWindowShownChatService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost.service'
export { IExtensionRemoteAgentHostsService } from 'vs/platform/agentHost/common/extensionRemoteAgentHosts.service'
export {
  IFocusedSessionHostService,
  ISessionHost,
  ISessionHostService
} from 'vs/workbench/services/sessions/browser/sessionHost.service'
export { ILocalChatAvailabilityService } from 'vs/workbench/contrib/chat/common/localChatAvailability.service'
export { INewSessionWorktreeSendChoiceService } from 'vs/workbench/contrib/sessions/browser/chat/newSessionWorktreeSendChoice.service'
export { IRemoteGitHubEnvironmentSharingService } from 'vs/platform/agentHost/common/missionControlEnvironment.service'
export { IScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService.service'
export { IScreenshotToolService } from 'vs/workbench/contrib/screenshotTool/browser/screenshotTool.service'
export { ISessionAttentionService } from 'vs/workbench/contrib/sessions/common/sessionAttentionService.service'
export { ISessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService.service'
export { ISessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/sessionRepositoryPicker.service'
export { ISessionsHostLayoutService } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService.service'
export { ISessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/sessionsListPresentation.service'
export { ISessionsNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsNavigationService.service'
export { ISessionsViewLocator } from 'vs/workbench/contrib/sessions/browser/views/sessionsView.service'
export { ISideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement.service'
export { ISizeService } from 'vs/platform/theme/common/sizeService.service'
export { IUnattendedRestartService } from 'vs/workbench/services/lifecycle/common/unattendedRestart.service'
export { IUntitledDocumentTelemetryService } from 'vs/workbench/services/untitled/common/untitledDocumentTelemetry.service'
export { IWorkspaceFolderLocationService } from 'vs/platform/workspace/common/folderLocations.service'
export { IWorktreeSendChoiceTargetService } from 'vs/workbench/contrib/chat/browser/agentSessions/worktreeSendChoiceTarget.service'

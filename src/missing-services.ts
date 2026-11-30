import { mainWindow } from 'vs/base/browser/window'
import { CancellationToken } from 'vs/base/common/cancellation'
import {
  DynamicListEventMultiplexer,
  Emitter,
  Event,
  type IDynamicListEventMultiplexer
} from 'vs/base/common/event'
import { Disposable, type IDisposable, toDisposable } from 'vs/base/common/lifecycle'
import { ResourceMap, ResourceSet } from 'vs/base/common/map'
import { constObservable, observableValue } from 'vs/base/common/observable'
import { OS } from 'vs/base/common/platform'
import { joinPath } from 'vs/base/common/resources'
import { URI } from 'vs/base/common/uri'
import { ICodeEditorService } from 'vs/editor/browser/services/codeEditorService.service'
import { InlineCompletionsService } from 'vs/editor/browser/services/inlineCompletionsService'
import { IInlineCompletionsService } from 'vs/editor/browser/services/inlineCompletionsService.service'
import { WorkerBasedDiffProviderFactoryService } from 'vs/editor/browser/widget/diffEditor/diffProviderFactoryService'
import { IDiffProviderFactoryService } from 'vs/editor/browser/widget/diffEditor/diffProviderFactoryService.service'
import { LanguageConfigurationService } from 'vs/editor/common/languages/languageConfigurationRegistry'
import { ILanguageConfigurationService } from 'vs/editor/common/languages/languageConfigurationRegistry.service'
import { LanguageFeatureDebounceService } from 'vs/editor/common/services/languageFeatureDebounce'
import { ILanguageFeatureDebounceService } from 'vs/editor/common/services/languageFeatureDebounce.service'
import { ILanguageFeaturesService } from 'vs/editor/common/services/languageFeatures.service'
import { LanguageFeaturesService } from 'vs/editor/common/services/languageFeaturesService'
import { IModelService } from 'vs/editor/common/services/model.service'
import { ISemanticTokensStylingService } from 'vs/editor/common/services/semanticTokensStyling.service'
import { SemanticTokensStylingService } from 'vs/editor/common/services/semanticTokensStylingService'
import { ITreeSitterLibraryService } from 'vs/editor/common/services/treeSitter/treeSitterLibraryService.service'
import { ITreeSitterThemeService } from 'vs/editor/common/services/treeSitter/treeSitterThemeService.service'
import { ITreeViewsDnDService } from 'vs/editor/common/services/treeViewsDndService.service'
import { CodeLensCache } from 'vs/editor/contrib/codelens/browser/codeLensCache'
import { ICodeLensCache } from 'vs/editor/contrib/codelens/browser/codeLensCache.service'
import { OutlineModelService } from 'vs/editor/contrib/documentSymbols/browser/outlineModel'
import { IOutlineModelService } from 'vs/editor/contrib/documentSymbols/browser/outlineModel.service'
import { EditorCancellationTokens } from 'vs/editor/contrib/editorState/browser/keybindingCancellation'
import { IEditorCancellationTokens } from 'vs/editor/contrib/editorState/browser/keybindingCancellation.service'
import { MarkerNavigationService } from 'vs/editor/contrib/gotoError/browser/markerNavigationService'
import { IMarkerNavigationService } from 'vs/editor/contrib/gotoError/browser/markerNavigationService.service'
import { SymbolNavigationService } from 'vs/editor/contrib/gotoSymbol/browser/symbolNavigation'
import { ISymbolNavigationService } from 'vs/editor/contrib/gotoSymbol/browser/symbolNavigation.service'
import { InlayHintsCache } from 'vs/editor/contrib/inlayHints/browser/inlayHintsController'
import { IInlayHintsCache } from 'vs/editor/contrib/inlayHints/browser/inlayHintsController.service'
import { PeekViewService } from 'vs/editor/contrib/peekView/browser/peekView'
import { IPeekViewService } from 'vs/editor/contrib/peekView/browser/peekView.service'
import { SuggestMemoryService } from 'vs/editor/contrib/suggest/browser/suggestMemory'
import { ISuggestMemoryService } from 'vs/editor/contrib/suggest/browser/suggestMemory.service'
import { StandaloneServices } from 'vs/editor/standalone/browser/standaloneServices'
import { IAccessibleViewService } from 'vs/platform/accessibility/browser/accessibleView.service'
import { ActionWidgetService } from 'vs/platform/actionWidget/browser/actionWidget'
import { IActionWidgetService } from 'vs/platform/actionWidget/browser/actionWidget.service'
import { IActionViewItemService } from 'vs/platform/actions/browser/actionViewItemService.service'
import { IContextKeyService } from 'vs/platform/contextkey/common/contextkey.service'
import { IExtensionHostDebugService } from 'vs/platform/debug/common/extensionHostDebug.service'
import { NullDiagnosticsService } from 'vs/platform/diagnostics/common/diagnostics'
import { IDiagnosticsService } from 'vs/platform/diagnostics/common/diagnostics.service'
import { IFileDialogService } from 'vs/platform/dialogs/common/dialogs.service'
import { IDownloadService } from 'vs/platform/download/common/download.service'
import { IEncryptionService } from 'vs/platform/encryption/common/encryptionService.service'
import { IEnvironmentService } from 'vs/platform/environment/common/environment.service'
import { IExtensionGalleryManifestService } from 'vs/platform/extensionManagement/common/extensionGalleryManifest.service'
import type { AllowedExtensionsConfigValueType } from 'vs/platform/extensionManagement/common/extensionManagement'
import {
  IAllowedExtensionsService,
  IExtensionGalleryService,
  IExtensionTipsService,
  IGlobalExtensionEnablementService
} from 'vs/platform/extensionManagement/common/extensionManagement.service'
import { IExtensionStorageService } from 'vs/platform/extensionManagement/common/extensionStorage.service'
import { IExtensionsProfileScannerService } from 'vs/platform/extensionManagement/common/extensionsProfileScannerService.service'
import { IExtensionsScannerService } from 'vs/platform/extensionManagement/common/extensionsScannerService.service'
import { IExtensionRecommendationNotificationService } from 'vs/platform/extensionRecommendations/common/extensionRecommendations.service'
import { IExtensionResourceLoaderService } from 'vs/platform/extensionResourceLoader/common/extensionResourceLoader.service'
import type {
  IExtension,
  IRelaxedExtensionDescription
} from 'vs/platform/extensions/common/extensions'
import { IBuiltinExtensionsScannerService } from 'vs/platform/extensions/common/extensions.service'
import { IFileService } from 'vs/platform/files/common/files.service'
import { IBrowserResourceService } from 'vs/platform/files/common/browserResourceService.service'
import { IHoverService } from 'vs/platform/hover/browser/hover.service'
import { HoverService } from 'vs/platform/hover/browser/hoverService'
import { InstantiationType, registerSingleton } from 'vs/platform/instantiation/common/extensions'
import { IKeyboardLayoutService } from 'vs/platform/keyboardLayout/common/keyboardLayout.service'
import type { ILanguagePackItem } from 'vs/platform/languagePacks/common/languagePacks'
import { ILanguagePackService } from 'vs/platform/languagePacks/common/languagePacks.service'
import {
  AbstractLoggerService,
  type ILogger,
  LogLevel,
  NullLogger
} from 'vs/platform/log/common/log'
import { ILoggerService } from 'vs/platform/log/common/log.service'
import {
  IAllowedMcpServersService,
  IMcpGalleryService
} from 'vs/platform/mcp/common/mcpManagement.service'
import { IMcpResourceScannerService } from 'vs/platform/mcp/common/mcpResourceScannerService.service'
import {
  NullFileManagedSettingsService,
  NullManagedSettingsService,
  NullNativeManagedSettingsService
} from 'vs/platform/policy/common/copilotManagedSettings'
import {
  IFileManagedSettingsService,
  IManagedSettingsService,
  INativeManagedSettingsService
} from 'vs/platform/policy/common/copilotManagedSettings.service'
import { NullPolicyService } from 'vs/platform/policy/common/policy'
import { IPolicyService } from 'vs/platform/policy/common/policy.service'
import { IProductService } from 'vs/platform/product/common/productService.service'
import { IRemoteAuthorityResolverService } from 'vs/platform/remote/common/remoteAuthorityResolver.service'
import { IRemoteExtensionsScannerService } from 'vs/platform/remote/common/remoteExtensionsScanner.service'
import { IRemoteSocketFactoryService } from 'vs/platform/remote/common/remoteSocketFactoryService.service'
import { IRequestService } from 'vs/platform/request/common/request.service'
import { ISecretStorageService } from 'vs/platform/secrets/common/secrets.service'
import type { IMessage } from 'vs/platform/sign/common/sign'
import { ISignService } from 'vs/platform/sign/common/sign.service'
import { ICustomEndpointTelemetryService } from 'vs/platform/telemetry/common/telemetry.service'
import {
  NullEndpointTelemetryService,
  NullTelemetryService
} from 'vs/platform/telemetry/common/telemetryUtils'
import { TerminalLocation } from 'vs/platform/terminal/common/terminal'
import { ITerminalLogService } from 'vs/platform/terminal/common/terminal.service'
import { ITunnelService } from 'vs/platform/tunnel/common/tunnel.service'
import { IUndoRedoService } from 'vs/platform/undoRedo/common/undoRedo.service'
import { UndoRedoService } from 'vs/platform/undoRedo/common/undoRedoService'
import { State } from 'vs/platform/update/common/update'
import { IUpdateService } from 'vs/platform/update/common/update.service'
import { IUriIdentityService } from 'vs/platform/uriIdentity/common/uriIdentity.service'
import { UriIdentityService } from 'vs/platform/uriIdentity/common/uriIdentityService'
import { IURLService } from 'vs/platform/url/common/url.service'
import { toUserDataProfile } from 'vs/platform/userDataProfile/common/userDataProfile'
import { IUserDataProfilesService } from 'vs/platform/userDataProfile/common/userDataProfile.service'
import { IUserDataProfileStorageService } from 'vs/platform/userDataProfile/common/userDataProfileStorageService.service'
import { IIgnoredExtensionsManagementService } from 'vs/platform/userDataSync/common/ignoredExtensions.service'
import { SyncStatus } from 'vs/platform/userDataSync/common/userDataSync'
import {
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
import { IUserDataSyncAccountService } from 'vs/platform/userDataSync/common/userDataSyncAccount.service'
import { IUserDataSyncMachinesService } from 'vs/platform/userDataSync/common/userDataSyncMachines.service'
import {
  NullSharedWebContentExtractorService,
  NullWebContentExtractorService
} from 'vs/platform/webContentExtractor/common/webContentExtractor'
import {
  ISharedWebContentExtractorService,
  IWebContentExtractorService
} from 'vs/platform/webContentExtractor/common/webContentExtractor.service'
import { ICanonicalUriService } from 'vs/platform/workspace/common/canonicalUri.service'
import { IEditSessionIdentityService } from 'vs/platform/workspace/common/editSessions.service'
import { WorkspaceTrustUriResponse } from 'vs/platform/workspace/common/workspaceTrust'
import {
  IWorkspaceTrustEnablementService,
  IWorkspaceTrustRequestService
} from 'vs/platform/workspace/common/workspaceTrust.service'
import { IWorkspacesService } from 'vs/platform/workspaces/common/workspaces.service'
import {
  type ExtensionStatusBarEntry,
  IExtensionStatusBarItemService,
  StatusBarUpdateKind
} from 'vs/workbench/api/browser/statusBarService'
import { IBreadcrumbsService } from 'vs/workbench/browser/parts/editor/breadcrumbs.service'
import {
  DEFAULT_EDITOR_PART_OPTIONS,
  type IEditorGroupView
} from 'vs/workbench/browser/parts/editor/editor'
import type { IViewContainerModel } from 'vs/workbench/common/views'
import { IViewDescriptorService } from 'vs/workbench/common/views.service'
import { IChatAttachmentResolveService } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentResolveService.service'
import { IChatContextPickService } from 'vs/workbench/contrib/chat/browser/attachments/chatContextPickService.service'
import {
  IChatAccessibilityService,
  IChatCodeBlockContextProviderService,
  IChatWidgetService,
  IQuickChatService
} from 'vs/workbench/contrib/chat/browser/chat.service'
import { IChatOutputRendererService } from 'vs/workbench/contrib/chat/browser/chatOutputItemRenderer.service'
import { IChatMarkdownAnchorService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatMarkdownAnchorService.service'
import { IChatVariablesService } from 'vs/workbench/contrib/chat/common/attachments/chatVariables.service'
import { IChatService } from 'vs/workbench/contrib/chat/common/chatService/chatService.service'
import { SessionType } from 'vs/workbench/contrib/chat/common/chatSessionsService'
import { IChatSessionsService } from 'vs/workbench/contrib/chat/common/chatSessionsService.service'
import { ICodeMapperService } from 'vs/workbench/contrib/chat/common/editing/chatCodeMapperService.service'
import { IChatEditingService } from 'vs/workbench/contrib/chat/common/editing/chatEditingService.service'
import { ILanguageModelIgnoredFilesService } from 'vs/workbench/contrib/chat/common/ignoredFiles.service'
import { ILanguageModelStatsService } from 'vs/workbench/contrib/chat/common/languageModelStats.service'
import { ILanguageModelsService } from 'vs/workbench/contrib/chat/common/languageModels.service'
import { IChatTransferService } from 'vs/workbench/contrib/chat/common/model/chatTransferService.service'
import {
  IChatAgentNameService,
  IChatAgentService
} from 'vs/workbench/contrib/chat/common/participants/chatAgents.service'
import { IChatSlashCommandService } from 'vs/workbench/contrib/chat/common/participants/chatSlashCommands.service'
import { IPromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsService.service'
import { IChatTodoListService } from 'vs/workbench/contrib/chat/common/tools/chatTodoListService.service'
import { ILanguageModelToolsService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsService.service'
import { IChatWidgetHistoryService } from 'vs/workbench/contrib/chat/common/widget/chatWidgetHistoryService.service'
import { ICommentService } from 'vs/workbench/contrib/comments/browser/commentService.service'
import { ICustomEditorService } from 'vs/workbench/contrib/customEditor/common/customEditor.service'
import type {
  IAdapterManager,
  IDebugModel,
  IViewModel
} from 'vs/workbench/contrib/debug/common/debug'
import { IDebugService } from 'vs/workbench/contrib/debug/common/debug.service'
import { IDebugVisualizerService } from 'vs/workbench/contrib/debug/common/debugVisualizers.service'
import type { SyncResource } from 'vs/workbench/contrib/editSessions/common/editSessions'
import {
  IEditSessionsLogService,
  IEditSessionsStorageService
} from 'vs/workbench/contrib/editSessions/common/editSessions.service'
import { IExtensionsWorkbenchService } from 'vs/workbench/contrib/extensions/common/extensions.service'
import { IExternalUriOpenerService } from 'vs/workbench/contrib/externalUriOpener/common/externalUriOpenerService.service'
import { IExplorerService } from 'vs/workbench/contrib/files/browser/files.service'
import { IInlineChatSessionService } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionService.service'
import { IInteractiveDocumentService } from 'vs/workbench/contrib/interactive/browser/interactiveDocumentService.service'
import { IInteractiveHistoryService } from 'vs/workbench/contrib/interactive/browser/interactiveHistoryService.service'
import { ITroubleshootIssueService } from 'vs/workbench/contrib/issue/browser/issueTroubleshoot.service'
import {
  IIssueFormService,
  IWorkbenchIssueService
} from 'vs/workbench/contrib/issue/common/issue.service'
import { IMcpRegistry } from 'vs/workbench/contrib/mcp/common/mcpRegistryTypes.service'
import {
  IMcpElicitationService,
  IMcpSamplingService,
  IMcpService,
  IMcpWorkbenchService
} from 'vs/workbench/contrib/mcp/common/mcpTypes.service'
import { IMultiDiffSourceResolverService } from 'vs/workbench/contrib/multiDiffEditor/browser/multiDiffSourceResolverService.service'
import { INotebookOriginalCellModelFactory } from 'vs/workbench/contrib/notebook/browser/diff/inlineDiff/notebookOriginalCellModelFactory.service'
import { INotebookOriginalModelReferenceFactory } from 'vs/workbench/contrib/notebook/browser/diff/inlineDiff/notebookOriginalModelRefFactory.service'
import { INotebookEditorService } from 'vs/workbench/contrib/notebook/browser/services/notebookEditorService.service'
import { INotebookCellOutlineDataSourceFactory } from 'vs/workbench/contrib/notebook/browser/viewModel/notebookOutlineDataSourceFactory.service'
import { INotebookCellStatusBarService } from 'vs/workbench/contrib/notebook/common/notebookCellStatusBarService.service'
import { INotebookEditorModelResolverService } from 'vs/workbench/contrib/notebook/common/notebookEditorModelResolverService.service'
import { INotebookExecutionService } from 'vs/workbench/contrib/notebook/common/notebookExecutionService.service'
import { INotebookExecutionStateService } from 'vs/workbench/contrib/notebook/common/notebookExecutionStateService.service'
import {
  INotebookKernelHistoryService,
  INotebookKernelService
} from 'vs/workbench/contrib/notebook/common/notebookKernelService.service'
import { INotebookKeymapService } from 'vs/workbench/contrib/notebook/common/notebookKeymapService.service'
import { INotebookLoggingService } from 'vs/workbench/contrib/notebook/common/notebookLoggingService.service'
import { INotebookRendererMessagingService } from 'vs/workbench/contrib/notebook/common/notebookRendererMessagingService.service'
import { INotebookService } from 'vs/workbench/contrib/notebook/common/notebookService.service'
import { INotebookEditorWorkerService } from 'vs/workbench/contrib/notebook/common/services/notebookWorkerService.service'
import { IPreferencesSearchService } from 'vs/workbench/contrib/preferences/common/preferences.service'
import { IRemoteCodingAgentsService } from 'vs/workbench/contrib/remoteCodingAgents/common/remoteCodingAgentsService.service'
import { IQuickDiffModelService } from 'vs/workbench/contrib/scm/browser/quickDiffModel.service'
import { IQuickDiffService } from 'vs/workbench/contrib/scm/common/quickDiff.service'
import { ISCMService, ISCMViewService } from 'vs/workbench/contrib/scm/common/scm.service'
import { IReplaceService } from 'vs/workbench/contrib/search/browser/replace.service'
import { ISearchViewModelWorkbenchService } from 'vs/workbench/contrib/search/browser/searchTreeModel/searchViewModelWorkbenchService.service'
import { INotebookSearchService } from 'vs/workbench/contrib/search/common/notebookSearch.service'
import { ISearchHistoryService } from 'vs/workbench/contrib/search/common/searchHistoryService.service'
import { IShareService } from 'vs/workbench/contrib/share/common/share.service'
import { ISnippetsService } from 'vs/workbench/contrib/snippets/browser/snippets.service'
import { ISpeechService } from 'vs/workbench/contrib/speech/common/speechService.service'
import { NoOpWorkspaceTagsService } from 'vs/workbench/contrib/tags/browser/workspaceTagsService'
import { IWorkspaceTagsService } from 'vs/workbench/contrib/tags/common/workspaceTags.service'
import { ITaskService } from 'vs/workbench/contrib/tasks/common/taskService.service'
import {
  type ITerminalInstance,
  TerminalConnectionState
} from 'vs/workbench/contrib/terminal/browser/terminal'
import {
  ITerminalChatService,
  ITerminalConfigurationService,
  ITerminalEditingService,
  ITerminalEditorService,
  ITerminalGroupService,
  ITerminalInstanceService,
  ITerminalService
} from 'vs/workbench/contrib/terminal/browser/terminal.service'
import { IEnvironmentVariableService } from 'vs/workbench/contrib/terminal/common/environmentVariable.service'
import {
  ITerminalProfileResolverService,
  ITerminalProfileService
} from 'vs/workbench/contrib/terminal/common/terminal.service'
import { ITerminalContributionService } from 'vs/workbench/contrib/terminal/common/terminalExtensionPoints.service'
import { ITerminalLinkProviderService } from 'vs/workbench/contrib/terminalContrib/links/browser/links.service'
import { ITerminalQuickFixService } from 'vs/workbench/contrib/terminalContrib/quickFix/browser/quickFix.service'
import { ITerminalCompletionService } from 'vs/workbench/contrib/terminalContrib/suggest/browser/terminalCompletionService.service'
import { ITestCoverageService } from 'vs/workbench/contrib/testing/common/testCoverageService.service'
import { ITestExplorerFilterState } from 'vs/workbench/contrib/testing/common/testExplorerFilterState.service'
import { ITestProfileService } from 'vs/workbench/contrib/testing/common/testProfileService.service'
import { ITestResultService } from 'vs/workbench/contrib/testing/common/testResultService.service'
import { ITestResultStorage } from 'vs/workbench/contrib/testing/common/testResultStorage.service'
import { ITestService } from 'vs/workbench/contrib/testing/common/testService.service'
import { ITestingContinuousRunService } from 'vs/workbench/contrib/testing/common/testingContinuousRunService.service'
import { ITestingDecorationsService } from 'vs/workbench/contrib/testing/common/testingDecorations.service'
import { ITestingPeekOpener } from 'vs/workbench/contrib/testing/common/testingPeekOpener.service'
import { ITimelineService } from 'vs/workbench/contrib/timeline/common/timeline.service'
import { ITrustedDomainService } from 'vs/workbench/contrib/url/common/trustedDomainService.service'
import type { IWebview } from 'vs/workbench/contrib/webview/browser/webview'
import { IWebviewService } from 'vs/workbench/contrib/webview/browser/webview.service'
import { IWebviewWorkbenchService } from 'vs/workbench/contrib/webviewPanel/browser/webviewWorkbenchService.service'
import { IWebviewViewService } from 'vs/workbench/contrib/webviewView/browser/webviewViewService.service'
import { IWalkthroughsService } from 'vs/workbench/contrib/welcomeGettingStarted/browser/gettingStartedService.service'
import { IAccessibleViewInformationService } from 'vs/workbench/services/accessibility/common/accessibleViewInformationService.service'
import { IActivityService } from 'vs/workbench/services/activity/common/activity.service'
import { IAiEmbeddingVectorService } from 'vs/workbench/services/aiEmbeddingVector/common/aiEmbeddingVectorService.service'
import { IAiRelatedInformationService } from 'vs/workbench/services/aiRelatedInformation/common/aiRelatedInformation.service'
import { IWorkbenchAssignmentService } from 'vs/workbench/services/assignment/common/assignmentService.service'
import { IAuthenticationAccessService } from 'vs/workbench/services/authentication/browser/authenticationAccessService.service'
import { IAuthenticationMcpAccessService } from 'vs/workbench/services/authentication/browser/authenticationMcpAccessService.service'
import { IAuthenticationMcpService } from 'vs/workbench/services/authentication/browser/authenticationMcpService.service'
import { IAuthenticationMcpUsageService } from 'vs/workbench/services/authentication/browser/authenticationMcpUsageService.service'
import { IAuthenticationUsageService } from 'vs/workbench/services/authentication/browser/authenticationUsageService.service'
import {
  IAuthenticationExtensionsService,
  IAuthenticationService
} from 'vs/workbench/services/authentication/common/authentication.service'
import { IAuthenticationQueryService } from 'vs/workbench/services/authentication/common/authenticationQuery.service'
import { IDynamicAuthenticationProviderStorageService } from 'vs/workbench/services/authentication/common/dynamicAuthenticationProviderStorage.service'
import { IAuxiliaryWindowService } from 'vs/workbench/services/auxiliaryWindow/browser/auxiliaryWindowService.service'
import { IBannerService } from 'vs/workbench/services/banner/browser/bannerService.service'
import { IChatEntitlementService } from 'vs/workbench/services/chat/common/chatEntitlementService.service'
import { IJSONEditingService } from 'vs/workbench/services/configuration/common/jsonEditing.service'
import { IConfigurationResolverService } from 'vs/workbench/services/configurationResolver/common/configurationResolver.service'
import { IDecorationsService } from 'vs/workbench/services/decorations/common/decorations.service'
import { CodeEditorService } from 'vs/workbench/services/editor/browser/codeEditorService'
import { ICustomEditorLabelService } from 'vs/workbench/services/editor/common/customEditorLabelService.service'
import {
  GroupOrientation,
  type IEditorGroup,
  type IEditorPart,
  type IModalEditorPart
} from 'vs/workbench/services/editor/common/editorGroupsService'
import { IEditorGroupsService } from 'vs/workbench/services/editor/common/editorGroupsService.service'
import { IEditorPaneService } from 'vs/workbench/services/editor/common/editorPaneService.service'
import { IEditorResolverService } from 'vs/workbench/services/editor/common/editorResolverService.service'
import { IEditorService } from 'vs/workbench/services/editor/common/editorService.service'
import { IExtensionBisectService } from 'vs/workbench/services/extensionManagement/browser/extensionBisect.service'
import { IExtensionFeaturesManagementService } from 'vs/workbench/services/extensionManagement/common/extensionFeatures.service'
import { EnablementState } from 'vs/workbench/services/extensionManagement/common/extensionManagement'
import {
  IExtensionManagementServerService,
  IWebExtensionsScannerService,
  IWorkbenchExtensionEnablementService,
  IWorkbenchExtensionManagementService
} from 'vs/workbench/services/extensionManagement/common/extensionManagement.service'
import {
  IExtensionIgnoredRecommendationsService,
  IExtensionRecommendationsService
} from 'vs/workbench/services/extensionRecommendations/common/extensionRecommendations.service'
import { IWorkspaceExtensionsConfigService } from 'vs/workbench/services/extensionRecommendations/common/workspaceExtensionsConfig.service'
import { IExtensionUrlHandler } from 'vs/workbench/services/extensions/browser/extensionUrlHandler.service'
import { IExtensionManifestPropertiesService } from 'vs/workbench/services/extensions/common/extensionManifestPropertiesService.service'
import { NullExtensionService } from 'vs/workbench/services/extensions/common/extensions'
import { IExtensionService } from 'vs/workbench/services/extensions/common/extensions.service'
import { IElevatedFileService } from 'vs/workbench/services/files/common/elevatedFileService.service'
import { IFilesConfigurationService } from 'vs/workbench/services/filesConfiguration/common/filesConfigurationService.service'
import { IHistoryService } from 'vs/workbench/services/history/common/history.service'
import { IHostService } from 'vs/workbench/services/host/browser/host.service'
import type { IntegrityTestResult } from 'vs/workbench/services/integrity/common/integrity'
import { IIntegrityService } from 'vs/workbench/services/integrity/common/integrity.service'
import { FallbackKeyboardMapper } from 'vs/workbench/services/keybinding/common/fallbackKeyboardMapper'
import { IKeybindingEditingService } from 'vs/workbench/services/keybinding/common/keybindingEditing.service'
import { ILanguageDetectionService } from 'vs/workbench/services/languageDetection/common/languageDetectionWorkerService.service'
import { ILanguageStatusService } from 'vs/workbench/services/languageStatus/common/languageStatusService.service'
import { ILifecycleService } from 'vs/workbench/services/lifecycle/common/lifecycle.service'
import { AbstractLifecycleService } from 'vs/workbench/services/lifecycle/common/lifecycleService'
import {
  IActiveLanguagePackService,
  ILocaleService
} from 'vs/workbench/services/localization/common/locale.service'
import { IDefaultLogLevelsService } from 'vs/workbench/services/log/common/defaultLogLevels.service'
import { IWorkbenchMcpManagementService } from 'vs/workbench/services/mcp/common/mcpWorkbenchManagementService.service'
import { INotebookDocumentService } from 'vs/workbench/services/notebook/common/notebookDocumentService.service'
import { IOutlineService } from 'vs/workbench/services/outline/browser/outline.service'
import type {
  IOutputChannel,
  IOutputChannelDescriptor
} from 'vs/workbench/services/output/common/output'
import { IOutputService } from 'vs/workbench/services/output/common/output.service'
import { IPaneCompositePartService } from 'vs/workbench/services/panecomposite/browser/panecomposite.service'
import { IPathService } from 'vs/platform/path/common/pathService.service'
import { AccountPolicyGateState } from 'vs/workbench/services/policies/common/accountPolicyService'
import { IAccountPolicyGateService } from 'vs/workbench/services/policies/common/accountPolicyService.service'
import { IPreferencesService } from 'vs/workbench/services/preferences/common/preferences.service'
import { IRemoteAgentService } from 'vs/workbench/services/remote/common/remoteAgentService.service'
import { PortsEnablement } from 'vs/workbench/services/remote/common/remoteExplorerService'
import { IRemoteExplorerService } from 'vs/workbench/services/remote/common/remoteExplorerService.service'
import type { ISearchComplete } from 'vs/workbench/services/search/common/search'
import { ISearchService } from 'vs/workbench/services/search/common/search.service'
import { IStatusbarService } from 'vs/workbench/services/statusbar/browser/statusbar.service'
import { IEmbedderTerminalService } from 'vs/workbench/services/terminal/common/embedderTerminalService.service'
import { ITextMateTokenizationService } from 'vs/workbench/services/textMate/browser/textMateTokenizationFeature.service'
import { ITextEditorService } from 'vs/workbench/services/textfile/common/textEditorService.service'
import { ITextFileService } from 'vs/workbench/services/textfile/common/textfiles.service'
import { IHostColorSchemeService } from 'vs/workbench/services/themes/common/hostColorSchemeService.service'
import { ITimerService } from 'vs/workbench/services/timer/browser/timerService.service'
import { ITitleService } from 'vs/workbench/services/title/browser/titleService.service'
import { IUntitledTextEditorService } from 'vs/workbench/services/untitled/common/untitledTextEditorService.service'
import { IUserActivityService } from 'vs/workbench/services/userActivity/common/userActivityService.service'
import { IUserDataInitializationService } from 'vs/workbench/services/userData/browser/userDataInit.service'
import { IRemoteUserDataProfilesService } from 'vs/workbench/services/userDataProfile/common/remoteUserDataProfiles.service'
import {
  IUserDataProfileImportExportService,
  IUserDataProfileManagementService,
  IUserDataProfileService
} from 'vs/workbench/services/userDataProfile/common/userDataProfile.service'
import { UserDataProfileService } from 'vs/workbench/services/userDataProfile/common/userDataProfileService'
import { AccountStatus } from 'vs/workbench/services/userDataSync/common/userDataSync'
import { IUserDataSyncWorkbenchService } from 'vs/workbench/services/userDataSync/common/userDataSync.service'
import { IViewsService } from 'vs/workbench/services/views/common/viewsService.service'
import type {
  IWorkingCopyBackupMeta,
  IWorkingCopyIdentifier
} from 'vs/workbench/services/workingCopy/common/workingCopy'
import type { IResolvedWorkingCopyBackup } from 'vs/workbench/services/workingCopy/common/workingCopyBackup'
import { IWorkingCopyBackupService } from 'vs/workbench/services/workingCopy/common/workingCopyBackup.service'
import { IWorkingCopyEditorService } from 'vs/workbench/services/workingCopy/common/workingCopyEditorService.service'
import { IWorkingCopyFileService } from 'vs/workbench/services/workingCopy/common/workingCopyFileService.service'
import { IWorkingCopyHistoryService } from 'vs/workbench/services/workingCopy/common/workingCopyHistory.service'
import { IWorkingCopyService } from 'vs/workbench/services/workingCopy/common/workingCopyService.service'
import { IWorkspaceEditingService } from 'vs/workbench/services/workspaces/common/workspaceEditing.service'
import { IWorkspaceIdentityService } from 'vs/workbench/services/workspaces/common/workspaceIdentityService.service'
import { IAiSettingsSearchService } from 'vscode/src/vs/workbench/services/aiSettingsSearch/common/aiSettingsSearch.service'

import { Codicon } from 'vs/base/common/codicons'
import { EditorWorkerService } from 'vs/editor/browser/services/editorWorkerService'
import { IEditorWorkerService } from 'vs/editor/common/services/editorWorker.service'
import type {
  ContextKeyValue,
  IContextKey,
  IScopedContextKeyService
} from 'vs/platform/contextkey/common/contextkey.js'
import { NullDataChannelService } from 'vs/platform/dataChannel/common/dataChannel'
import {
  IDataChannelService,
  ILinkPresentationService
} from 'vs/platform/dataChannel/common/dataChannel.service'
import { IDefaultAccountService } from 'vs/platform/defaultAccount/common/defaultAccount.service'
import { IImageResizeService } from 'vs/platform/imageResize/common/imageResizeService.service'
import { LocalTranscriptionModelState } from 'vs/platform/localTranscription/common/localTranscription'
import { ILocalTranscriptionService } from 'vs/platform/localTranscription/common/localTranscription.service'
import { IMarkdownRendererService } from 'vs/platform/markdown/browser/markdownRenderer.service'
import { McpGalleryManifestStatus } from 'vs/platform/mcp/common/mcpGalleryManifest'
import { IMcpGalleryManifestService } from 'vs/platform/mcp/common/mcpGalleryManifest.service'
import { IMeteredConnectionService } from 'vs/platform/meteredConnection/common/meteredConnection.service.js'
import { IRemoteTunnelService } from 'vs/platform/remoteTunnel/common/remoteTunnel.service'
import { IDiffEditorCommandsService } from 'vs/workbench/browser/parts/editor/diffEditorCommandsService.service'
import { IVoiceModeOnboardingService } from 'vs/workbench/contrib/agentsVoice/browser/voiceModeOnboarding.service'
import { IAgentHostImportConversationStore } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostImportConversationStore.service'
import { IAgentHostProtectedResourcesService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostProtectedResourcesService.service'
import { IAgentHostSessionWorkingDirectorySynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectorySynchronizer.service'
import { IAgentHostShellInitSynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostShellInitSynchronizer.service'
import type { IAgentSessionsModel } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsModel'
import { IAgentSessionsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsService.service'
import { IAgentSessionProjectionService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentSessionProjectionService.service'
import { AgentStatusMode } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentTitleBarStatusService.js'
import { IAgentTitleBarStatusService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentTitleBarStatusService.service'
import { ISessionSummaryHoverService } from 'vs/workbench/contrib/chat/browser/agentSessions/sessionSummaryHoverService.service'
import { IChatPasteTargetService } from 'vs/workbench/contrib/chat/browser/chat.service'
import { IChatEditingExplanationModelManager } from 'vs/workbench/contrib/chat/browser/chatEditing/chatEditingExplanationModelManager.service'
import { IChatPetService } from 'vs/workbench/contrib/chat/browser/chatPetService.service'
import { IChatStatusItemService } from 'vs/workbench/contrib/chat/browser/chatStatus/chatStatusItemService.service'
import { ChatSubmitRequestOutcome } from 'vs/workbench/contrib/chat/browser/chatSubmitRequestHandlerService'
import { IChatSubmitRequestHandlerService } from 'vs/workbench/contrib/chat/browser/chatSubmitRequestHandlerService.service'
import { IChatTipService } from 'vs/workbench/contrib/chat/browser/chatTipService.service.js'
import { IChatContextService } from 'vs/workbench/contrib/chat/browser/contextContrib/chatContextService.service'
import { IChatModelFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatModelFeedbackSurveyService.service'
import { IChatSpeechToTextService } from 'vs/workbench/contrib/chat/browser/speechToText/chatSpeechToTextService.service'
import { IDictationOnboardingService } from 'vs/workbench/contrib/chat/browser/speechToText/dictationOnboarding.service'
import { IVoiceCodeTranscriptionClient } from 'vs/workbench/contrib/chat/browser/speechToText/voiceCodeTranscriptionClient.service'
import { IVoiceInputModeService } from 'vs/workbench/contrib/chat/browser/voiceInputMode/voiceInputMode.service'
import { IChatOutputPartStateCache } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatOutputPartStateCache.service'
import { ICodeCompareModelService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatTextEditContentPart.service'
import { IChatPetWidgetService } from 'vs/workbench/contrib/chat/browser/widget/chatPetWidgetService.service'
import { IChatInputNoticeHubService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNoticeHub.service'
import { IAICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/common/aiCustomizationWorkspaceService.service'
import { IChatModeService } from 'vs/workbench/contrib/chat/common/chatModes.service'
import { IChatRequestOriginService } from 'vs/workbench/contrib/chat/common/chatRequestOrigin.service'
import { IChatSideChatService } from 'vs/workbench/contrib/chat/common/chatSideChatService.service'
import { ILanguageModelsConfigurationService } from 'vs/workbench/contrib/chat/common/languageModelsConfiguration.service.js'
import { IAgentPluginRepositoryService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginRepositoryService.service.js'
import { IAgentPluginService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service.js'
import { IPluginMarketplaceService } from 'vs/workbench/contrib/chat/common/plugins/pluginMarketplaceService.service.js'
import { Target } from 'vs/workbench/contrib/chat/common/promptSyntax/promptTypes.js'
import { ICustomizationMigrationService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationService.service'
import { ISessionChatPillVisibilityService } from 'vs/workbench/contrib/chat/common/sessionChatPills.service'
import { ILanguageModelToolsConfirmationService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsConfirmationService.service'
import {
  ToolDataSource,
  ToolSet,
  VSCodeToolReference
} from 'vs/workbench/contrib/chat/common/tools/languageModelToolsService'
import { IChatLayoutService } from 'vs/workbench/contrib/chat/common/widget/chatLayoutService.service'
import { IRandomService } from 'vs/workbench/contrib/editTelemetry/browser/randomService.service'
import { IAiEditTelemetryService } from 'vs/workbench/contrib/editTelemetry/browser/telemetry/aiEditTelemetry/aiEditTelemetryService.service'
import { IInlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver.service'
import { LazyCollectionState } from 'vs/workbench/contrib/mcp/common/mcpTypes'
import { INotebookOutlineEntryFactory } from 'vs/workbench/contrib/notebook/browser/viewModel/notebookOutlineEntryFactory.service'
import { ISCMRepositorySelectionMode } from 'vs/workbench/contrib/scm/common/scm'
import { ITerminalChatSessionResolver } from 'vs/workbench/contrib/terminalContrib/chat/browser/terminalChatSessionResolver.service'
import { IAgentSdkSetupService } from 'vs/workbench/services/agentHost/browser/agentSdkSetupService.service'
import { ICodexAccountService } from 'vs/workbench/services/agentHost/browser/codexAccountService.service'
import { ChatEntitlement } from 'vs/workbench/services/chat/common/chatEntitlementService'
import { IInlineCompletionsUnificationService } from 'vs/workbench/services/inlineCompletions/common/inlineCompletionsUnification.service'
import { IUserAttentionService } from 'vs/workbench/services/userAttention/common/userAttentionService.service'
import { IWorkspaceFolderLabelService } from 'vs/workbench/services/workspaces/common/workspaceFolderLabelService.service'
import {
  getBuiltInExtensionTranslationsUris,
  getExtensionIdProvidingCurrentLocale
} from './l10n.js'
import { Unsupported, unsupported } from './tools.js'

import { NullAgentHostService } from 'vs/platform/agentHost/browser/nullAgentHostService'
import { NullSSHRemoteAgentHostService } from 'vs/platform/agentHost/browser/nullSshRemoteAgentHostService'
import { IAgentHostByokLmHandler } from 'vs/platform/agentHost/common/agentHostByokLm.service'
import { IAgentHostConnectionsService } from 'vs/platform/agentHost/common/agentHostConnectionsService.service'
import { IAgentHostEnablementService } from 'vs/platform/agentHost/common/agentHostEnablementService.service'
import { IAgentHostResourceService } from 'vs/platform/agentHost/common/agentHostResourceService.service'
import { IAgentHostService } from 'vs/platform/agentHost/common/agentService.service'
import {
  ICloudSandboxAgentHostService,
  ICloudSandboxApiService,
  ICloudSandboxDraftPreparationService
} from 'vs/platform/agentHost/common/cloudSandboxAgentHost.service'
import { IRemoteAgentHostLocationPreferenceService } from 'vs/platform/agentHost/common/remoteAgentHostLocationPreference.service'
import { NullRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.js'
import { IRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.service'
import { ISSHRemoteAgentHostService } from 'vs/platform/agentHost/common/sshRemoteAgentHost.service'
import { ITunnelAgentHostService } from 'vs/platform/agentHost/common/tunnelAgentHost.service'
import { IAgentNetworkFilterService } from 'vs/platform/networkFilter/common/networkFilterService.service.js'
import { ISandboxHelperService } from 'vs/platform/sandbox/common/sandboxHelperService.service.js'
import { ITerminalSandboxService } from 'vs/platform/sandbox/common/terminalSandboxService.service.js'
import { IChatDashboardService } from 'vs/sessions/browser/chatDashboardService.service'
import { IMobileVisualViewport } from 'vs/sessions/browser/parts/mobile/mobileVisualViewport.service'
import { ISessionsSetUpService } from 'vs/sessions/browser/sessionsSetUpService.service'
import { IDevContainerAgentHostService } from 'vs/workbench/contrib/sessions/common/devContainerAgentHostService.service'
import { IAgentFeedbackService } from 'vs/workbench/contrib/sessions/browser/agentFeedback.service'
import { IAquariumService } from 'vs/workbench/contrib/sessions/browser/aquarium.service'
import { ChangesViewMode } from 'vs/workbench/contrib/sessions/common/changes.js'
import { IChangesViewService } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
import { ISessionChangesService } from 'vs/workbench/services/sessions/common/sessionChangesService.service'
import { ISessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService.service'
import { INewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice.service'
import { INewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService.service'
import { ISessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge.service'
import { ISessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug.service'
import { ISessionTaskRunnerRegistry } from 'vs/sessions/contrib/chat/browser/sessionTaskRunner.service'
import { ISessionsTasksService } from 'vs/sessions/contrib/chat/browser/sessionsTasksService.service'
import { ICodeReviewService } from 'vs/workbench/contrib/sessions/browser/codeReviewService.service'
import { IDiffEditorOptionsService } from 'vs/workbench/services/editor/common/diffEditorOptionsService.service'
import { IGitHubService as IGitHubSessionService } from 'vs/workbench/contrib/sessions/browser/github/githubService.service'
import { IPullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache.service'
import { ICloudSandboxTelemetryService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/cloudSandboxTelemetry.service'
import { CloudSandboxLifecycleTelemetry } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/cloudSandboxLifecycleTelemetry'
import { IRemoteAgentHostConnectionCustomizationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostConnectionCustomization.service'
import { IAgentHostFilterService } from 'vs/workbench/contrib/sessions/common/agentHostFilter.service'
import { ISessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService.service'
import { IChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chatViewFactory.service'
import { ICustomViewGridPartService } from 'vs/sessions/services/customView/browser/customViewGridPartService.service'
import { ICustomViewService } from 'vs/workbench/contrib/sessions/browser/customView.service'
import { ISessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService.service'
import { ISessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService.service'
import { ISessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService.service'
import { ISessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService.service'
import { ISessionsPartService } from 'vs/workbench/services/sessions/browser/sessionsPartService.service'
import { ISessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService.service'
import { ISessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService.service'
import { ISessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService.service'
import { ISessionsWindowUsageService } from 'vs/sessions/services/sessions/browser/sessionsWindowUsageService.service'
import { ISessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache.service'
import { ISessionsManagementService } from 'vs/workbench/contrib/sessions/common/sessionsManagement.service'
import { IAgentsVoiceWindowService } from 'vs/workbench/contrib/agentsVoice/common/agentsVoice.service'
import { IVoiceTranscriptStore } from 'vs/workbench/contrib/agentsVoice/common/voiceTranscriptStore.service'
import { BrowserEditorInput } from 'vs/workbench/contrib/browserView/common/browserEditorInput'
import {
  IBrowserViewCDPService,
  IBrowserViewWorkbenchService
} from 'vs/workbench/contrib/browserView/common/browserView.service.js'
import { IBrowserZoomService } from 'vs/workbench/contrib/browserView/common/browserZoomService.service.js'
import { IAgentHostDebugLogsExportService } from 'vs/workbench/contrib/chat/browser/actions/exportAgentHostDebugLogsAction.service'
import { IAgentHostActiveClientService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostActiveClientService.service'
import { IAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService.service'
import { IAgentHostNewSessionFolderService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostNewSessionFolderService.service'
import { IAgentHostSessionWorkingDirectoryResolver } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectoryResolver.service'
import { IAgentHostToolSetEnablementService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostToolSetEnablementService.service'
import { IAgentHostUntitledProvisionalSessionService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostUntitledProvisionalSessionService.service'
import type { IAICustomizationItemSource } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationItemSource'
import { IAICustomizationItemsModel } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationItemsModel.service'
import { IChatAttachmentWidgetRegistry } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentWidgetRegistry.service'
import { IChatGoalSummaryService } from 'vs/workbench/contrib/chat/browser/chatGoalSummaryService.service'
import { IChatImageCarouselService } from 'vs/workbench/contrib/chat/browser/chatImageCarouselService.service.js'
import { IChatResponseFileChangesService } from 'vs/workbench/contrib/chat/browser/chatResponseFileChangesService.service'
import { IPlanReviewFeedbackService } from 'vs/workbench/contrib/chat/browser/planReviewFeedback/planReviewFeedbackService.service'
import { IChatToolRiskAssessmentService } from 'vs/workbench/contrib/chat/browser/tools/chatToolRiskAssessmentService.service'
import { IMicCaptureService } from 'vs/workbench/contrib/chat/browser/voiceClient/micCaptureService.service'
import { ITtsPlaybackService } from 'vs/workbench/contrib/chat/browser/voiceClient/ttsPlaybackService.service'
import { IVoiceSessionController } from 'vs/workbench/contrib/chat/browser/voiceClient/voiceSessionController.service'
import { IVoiceToolDispatchService } from 'vs/workbench/contrib/chat/browser/voiceClient/voiceToolDispatchService.service'
import { IChatInputNotificationService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNotificationService.service'
import { IChatPhoneInputPresenter } from 'vs/workbench/contrib/chat/browser/widget/input/chatPhoneInputPresenter.service'
import { IAutomationDialogService } from 'vs/workbench/contrib/chat/common/automations/automationDialogService.service'
import { IAutomationRunner } from 'vs/workbench/contrib/chat/common/automations/automationRunner.service'
import { IAutomationService } from 'vs/workbench/contrib/chat/common/automations/automationService.service'
import { IChatDebugService } from 'vs/workbench/contrib/chat/common/chatDebugService.service.js'
import type { IHarnessDescriptor } from 'vs/workbench/contrib/chat/common/customizationHarnessService'
import { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service'
import {
  ContributionEnablementState,
  type IEnablementModel
} from 'vs/workbench/contrib/chat/common/enablement.js'
import { IPluginGitService } from 'vs/workbench/contrib/chat/common/plugins/pluginGitService.service.js'
import { IPluginInstallService } from 'vs/workbench/contrib/chat/common/plugins/pluginInstallService.service'
import { IWorkspacePluginSettingsService } from 'vs/workbench/contrib/chat/common/plugins/workspacePluginSettingsService.service.js'
import { IChatArtifactsService } from 'vs/workbench/contrib/chat/common/tools/chatArtifactsService.service.js'
import { IToolResultCompressor } from 'vs/workbench/contrib/chat/common/tools/toolResultCompressor.service'
import { IVoiceClientService } from 'vs/workbench/contrib/chat/common/voiceClient/voiceClientService.service'
import { IVoicePlaybackService } from 'vs/workbench/contrib/chat/common/voicePlaybackService.service'
import { IChatResponseResourceFileSystemProvider } from 'vs/workbench/contrib/chat/common/widget/chatResponseResourceFileSystemProvider.service.js'
import { IGitService } from 'vs/workbench/contrib/git/common/gitService.service.js'
import { IGitHubUploadService } from 'vs/workbench/contrib/issue/browser/githubUploadService.service'
import { RecordingState } from 'vs/workbench/contrib/issue/browser/recordingService'
import { IRecordingService } from 'vs/workbench/contrib/issue/browser/recordingService.service'
import { IMcpDevModeDebugging } from 'vs/workbench/contrib/mcp/common/mcpDevMode.service.js'
import { IWorkbenchMcpGatewayService } from 'vs/workbench/contrib/mcp/common/mcpGatewayService.service.js'
import { IMcpSandboxService } from 'vs/workbench/contrib/mcp/common/mcpSandboxService.service.js'
import { IOnboardingScenarioService } from 'vs/workbench/contrib/onboarding/common/onboardingScenarioService.service'
import { ISplashStorageService } from 'vs/workbench/contrib/splash/browser/splash.service'
import { IAgentHostTerminalService } from 'vs/workbench/contrib/terminal/browser/agentHostTerminalService.service.js'
import { IOnboardingService } from 'vs/workbench/contrib/welcomeOnboarding/common/onboardingService.service.js'
import { IAgentEditorCommentsBridge } from 'vs/workbench/services/agentEditorComments/common/agentEditorComments.service'
import { IAgentHostFileSystemService } from 'vs/workbench/services/agentHost/common/agentHostFileSystemService.service'
import { IPowerService } from 'vs/workbench/services/power/common/powerService.service.js'
import { FileSystemProviderCapabilities } from './service-override/files.js'
import { IWSLRemoteAgentHostService } from 'vs/platform/agentHost/common/wslRemoteAgentHost.service.js'
import { ISessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService.service'
import { ISessionEditorWorkingSetService } from 'vs/sessions/contrib/layout/common/sessionEditorWorkingSet.service'
import { IConnectionDiagnosticsService } from 'vs/workbench/contrib/sessions/providers/remoteAgentHost/browser/connectionDiagnostics.service'
import { IRemoteSessionService } from 'vs/sessions/contrib/remoteSessions/common/remoteSessions.service'
import { IRemoteSessionChatService } from 'vs/sessions/contrib/remoteSessions/browser/remoteSessionChatService.service'
import { ISessionComparisonViewService } from 'vs/sessions/contrib/sessionComparison/browser/sessionComparisonViewService.service'
import { IAICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount.service'
import { IMcpWorkspaceInstallTargetService } from 'vs/workbench/services/mcp/common/mcpWorkspaceInstallTargetService.service'
import { ISessionComparisonService } from 'vs/workbench/contrib/sessions/common/sessionComparison.service'
import { IPlatformCustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/platformCustomizationMarketplaceService.service'
import { ICustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/customizationMarketplaceService.service'
import { ICopilotConnectorsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotConnectorsService.service'
import { ICustomizationMarketplaceInstallService } from 'vs/workbench/contrib/chat/common/customizationMarketplaceInstallService.service'
import { IChatTerminalOutputTextModelService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/chatTerminalOutputTextModelContentProvider.service'
import { IChatHarnessSwitchFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatHarnessSwitchFeedbackSurveyService.service'
import { IAgentPluginEnablementService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service'
import { ICustomizationMigrationTelemetryService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationTelemetryService.service'
import { ICustomizationsTelemetryService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationsTelemetryService.service'
import { IChatMicrosoftSignInProbeService } from 'vs/workbench/contrib/chat/browser/chatSetup/chatSetupMicrosoftProbe.service'
import { IChatUserInteractionOTelService } from 'vs/workbench/contrib/chat/browser/chatUserInteractionOTel.service'
import { ICloudSandboxModelCatalogService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/cloudSandboxModels.service'
import {
  IMissionControlAvailabilityService,
  IMissionControlEnvironmentService,
  IMissionControlSharingService
} from 'vs/platform/agentHost/common/missionControlEnvironment.service'
import { IRemoteAgentHostAuthenticationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostAuthentication.service'
import { IMcpCopilotGlobalConfigurationService } from 'vs/workbench/contrib/mcp/common/mcpCopilotGlobalConfigurationService.service'
import { IOnboardingTryoutService } from 'vs/workbench/contrib/onboarding/common/onboardingTryout.service'
import { ICodexContinuationService } from 'vs/workbench/services/agentHost/browser/codexContinuationService.service'
import { IExperimentalSettingsService } from 'vs/workbench/services/configuration/common/experimentalSettings.service'
import { IManagedSettingsPresentationService } from 'vs/workbench/services/configuration/common/managedSettingsPresentation.service'
import { IWorkbenchGitHubService } from 'vs/workbench/services/github/common/githubService.service'
import { IManagedSettingsUpdateService } from 'vs/workbench/services/policies/common/managedSettingsUpdate.service'
import { IAgentHostAdvertisedAuthenticationResolver } from 'vs/platform/agentHost/common/agentHostAdvertisedAuthentication.service'
import { IAgentHostMcpAppToolsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostMcpAppToolsService.service'
import { IAgentHostMcpOAuthMetadataService } from 'vs/platform/agentHost/common/agentHostMcpOAuthMetadataService.service'
import {
  IAgentHostPolicyContinuationPresenter,
  IAgentHostPolicyContinuationService
} from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
import { IAgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions.service'
import { IArtifactIntegrationRegistry } from 'vs/platform/artifactIntegrations/common/artifactIntegrationRegistry.service'
import { IChatOpenDiagnosticsService } from 'vs/workbench/contrib/chat/common/chatOpenDiagnosticsService.service'
import { IChatSessionReviewPreferencesService } from 'vs/workbench/contrib/chat/common/editing/chatSessionReviewPreferences.service'
import { IChatThinkingTitleService } from 'vs/workbench/contrib/chat/common/chatThinkingTitleService.service'
import { IChatUtilityModelService } from 'vs/workbench/contrib/chat/common/chatUtilityModelService.service'
import { IComputerUseSetupService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/computerUseSetup.service'
import { ICopilotExtensionsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotExtensionsService.service'
import { ICopilotHomeService } from 'vs/platform/environment/common/copilotHome.service'
import { IGetStartedChecklistService } from 'vs/sessions/contrib/getStarted/browser/getStartedChecklistService.service'
import { GetStartedChecklistMode } from 'vs/sessions/contrib/getStarted/common/getStartedChecklist'
import { IGitHubCredentialBroker } from 'vs/platform/github/common/remote/ipc.service'
import { ILocalModelService } from 'vs/workbench/services/agentHost/common/localModelService.service'
import { IPinnedCanvasService } from 'vs/workbench/contrib/sessions/browser/pinnedCanvases.service'
import { ISessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService.service'
import { IWindowCanvasService } from 'vs/workbench/contrib/sessions/browser/windowCanvas.service'
import { IWorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService.service'
import { WorktreeSuggestionVariant } from 'vs/workbench/contrib/sessions/common/worktreeSuggestion'

import { IAgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver.service'
import { IAgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService.service'
import { IAgentHostWorktreeLocationsCache } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeFolderChoices.service'
import { IAgentHostWorktreeSendChoiceService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeSendChoice.service'
import { IAgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame.service'
import { IAgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart.service'
import { IAgentsViewProvidersService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsViewProviders.service'
import { IChangesEditorScope } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
import { IChatEditPresentationService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatEditPresentation.service'
import { IChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener.service'
import { IChatUserImageAttachmentService } from 'vs/workbench/contrib/chat/browser/attachments/chatUserImageAttachments.service'
import { IChatViewHostService } from 'vs/workbench/contrib/chat/browser/chatViewHost.service'
import { IChatViewSessionsListService } from 'vs/workbench/contrib/chat/common/chatViewSessionsListService.service'
import { IChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindow.service'
import { IChatWindowTerminalsService } from 'vs/sessions/contrib/terminal/browser/chatWindowTerminals.service'
import { ICustomizationInstallationConfigurationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/customizationInstallationConfigurationService.service'
import { IEditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution.service'
import { IEditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders.service'
import { IEditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter.service'
import { IEditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime.service'
import { IEditorWindowShownChatService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost.service'
import { IExtensionRemoteAgentHostsService } from 'vs/platform/agentHost/common/extensionRemoteAgentHosts.service'
import {
  IFocusedSessionHostService,
  ISessionHost,
  ISessionHostService
} from 'vs/workbench/services/sessions/browser/sessionHost.service'
import { ILocalChatAvailabilityService } from 'vs/workbench/contrib/chat/common/localChatAvailability.service'
import { INewSessionWorktreeSendChoiceService } from 'vs/workbench/contrib/sessions/browser/chat/newSessionWorktreeSendChoice.service'
import { IRemoteGitHubEnvironmentSharingService } from 'vs/platform/agentHost/common/missionControlEnvironment.service'
import { IScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService.service'
import { IScreenshotToolService } from 'vs/workbench/contrib/screenshotTool/browser/screenshotTool.service'
import { ISessionAttentionService } from 'vs/workbench/contrib/sessions/common/sessionAttentionService.service'
import { ISessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService.service'
import { ISessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/sessionRepositoryPicker.service'
import { ISessionsHostLayoutService } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService.service'
import { ISessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/sessionsListPresentation.service'
import { ISessionsNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsNavigationService.service'
import { ISessionsViewLocator } from 'vs/workbench/contrib/sessions/browser/views/sessionsView.service'
import { ISideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement.service'
import { ISizeService } from 'vs/platform/theme/common/sizeService.service'
import { IUnattendedRestartService } from 'vs/workbench/services/lifecycle/common/unattendedRestart.service'
import { IUntitledDocumentTelemetryService } from 'vs/workbench/services/untitled/common/untitledDocumentTelemetry.service'
import { IWorkspaceFolderLocationService } from 'vs/platform/workspace/common/folderLocations.service'
import { IWorktreeSendChoiceTargetService } from 'vs/workbench/contrib/chat/browser/agentSessions/worktreeSendChoiceTarget.service'
/**
 * Editor services: all editor service that are not defined in vs/editor/standalone/
 */
registerSingleton(
  ILanguageConfigurationService,
  LanguageConfigurationService,
  InstantiationType.Delayed
)
registerSingleton(
  ISemanticTokensStylingService,
  SemanticTokensStylingService,
  InstantiationType.Delayed
)
registerSingleton(
  ILanguageFeatureDebounceService,
  LanguageFeatureDebounceService,
  InstantiationType.Delayed
)
registerSingleton(ILanguageFeaturesService, LanguageFeaturesService, InstantiationType.Delayed)
registerSingleton(ICodeEditorService, CodeEditorService, InstantiationType.Delayed)
registerSingleton(
  IDiffProviderFactoryService,
  WorkerBasedDiffProviderFactoryService,
  InstantiationType.Delayed
)
registerSingleton(ISymbolNavigationService, SymbolNavigationService, InstantiationType.Delayed)
registerSingleton(IEditorCancellationTokens, EditorCancellationTokens, InstantiationType.Delayed)
registerSingleton(IPeekViewService, PeekViewService, InstantiationType.Delayed)
registerSingleton(IOutlineModelService, OutlineModelService, InstantiationType.Delayed)
registerSingleton(IMarkerNavigationService, MarkerNavigationService, InstantiationType.Delayed)
registerSingleton(ISuggestMemoryService, SuggestMemoryService, InstantiationType.Delayed)
registerSingleton(ICodeLensCache, CodeLensCache, InstantiationType.Delayed)
registerSingleton(IHoverService, HoverService, InstantiationType.Delayed)
registerSingleton(IInlayHintsCache, InlayHintsCache, InstantiationType.Delayed)
registerSingleton(IActionWidgetService, ActionWidgetService, InstantiationType.Delayed)
registerSingleton(IUndoRedoService, UndoRedoService, InstantiationType.Delayed)
registerSingleton(IInlineCompletionsService, InlineCompletionsService, InstantiationType.Delayed)
registerSingleton(IEditorWorkerService, EditorWorkerService, InstantiationType.Eager)

/**
 * End editor services
 */
registerSingleton(
  ILoggerService,
  class NullLoggerService extends AbstractLoggerService {
    constructor() {
      super(LogLevel.Info, URI.file('logs.log'))
    }
    protected doCreateLogger(): ILogger {
      return new NullLogger()
    }
  },
  InstantiationType.Eager
)
class EditorService implements IEditorService {
  readonly _serviceBrand: IEditorService['_serviceBrand'] = undefined
  getVisibleTextEditorControls: IEditorService['getVisibleTextEditorControls'] = () => []
  onWillOpenEditor: IEditorService['onWillOpenEditor'] = Event.None
  onDidActiveEditorChange: IEditorService['onDidActiveEditorChange'] = Event.None
  onDidVisibleEditorsChange: IEditorService['onDidVisibleEditorsChange'] = Event.None
  onDidEditorsChange: IEditorService['onDidEditorsChange'] = Event.None
  onDidCloseEditor: IEditorService['onDidCloseEditor'] = Event.None
  activeEditorPane: IEditorService['activeEditorPane'] = undefined
  activeEditor: IEditorService['activeEditor'] = undefined
  get activeTextEditorControl(): IEditorService['activeTextEditorControl'] {
    return StandaloneServices.get(ICodeEditorService).getFocusedCodeEditor() ?? undefined
  }
  activeTextEditorLanguageId: IEditorService['activeTextEditorLanguageId'] = undefined
  visibleEditorPanes: IEditorService['visibleEditorPanes'] = []
  visibleEditors: IEditorService['visibleEditors'] = []
  visibleTextEditorControls: IEditorService['visibleTextEditorControls'] = []
  editors: IEditorService['editors'] = []
  count: IEditorService['count'] = 0
  getEditors: IEditorService['getEditors'] = () => []
  @Unsupported
  openEditor: IEditorService['openEditor'] = unsupported
  @Unsupported
  openEditors: IEditorService['openEditors'] = unsupported
  replaceEditors: IEditorService['replaceEditors'] = async () => {}
  isOpened: IEditorService['isOpened'] = () => false
  isVisible: IEditorService['isVisible'] = () => false
  closeEditor: IEditorService['closeEditor'] = async () => {}
  closeEditors: IEditorService['closeEditors'] = async () => {}
  findEditors: IEditorService['findEditors'] = () => []
  save: IEditorService['save'] = async () => ({ success: false, editors: [] })
  saveAll: IEditorService['saveAll'] = async () => ({ success: false, editors: [] })
  revert: IEditorService['revert'] = async () => false
  revertAll: IEditorService['revertAll'] = async () => false
  createScoped: IEditorService['createScoped'] = (): IEditorService => {
    return this
  }
}
registerSingleton(IEditorService, EditorService, InstantiationType.Eager)
class PaneCompositePartService implements IPaneCompositePartService {
  readonly _serviceBrand: IPaneCompositePartService['_serviceBrand'] = undefined
  getPaneCompositeIds: IPaneCompositePartService['getPaneCompositeIds'] = () => []
  onDidPaneCompositeOpen: IPaneCompositePartService['onDidPaneCompositeOpen'] = Event.None
  onDidPaneCompositeClose: IPaneCompositePartService['onDidPaneCompositeClose'] = Event.None
  openPaneComposite: IPaneCompositePartService['openPaneComposite'] = async () => undefined
  getActivePaneComposite: IPaneCompositePartService['getActivePaneComposite'] = () => undefined
  getPaneComposite: IPaneCompositePartService['getPaneComposite'] = () => undefined
  getPaneComposites: IPaneCompositePartService['getPaneComposites'] = () => []
  getPinnedPaneCompositeIds: IPaneCompositePartService['getPinnedPaneCompositeIds'] = () => []
  getVisiblePaneCompositeIds: IPaneCompositePartService['getVisiblePaneCompositeIds'] = () => []
  getProgressIndicator: IPaneCompositePartService['getProgressIndicator'] = () => undefined
  hideActivePaneComposite: IPaneCompositePartService['hideActivePaneComposite'] = () => {}
  @Unsupported
  getLastActivePaneCompositeId: IPaneCompositePartService['getLastActivePaneCompositeId'] =
    unsupported
  @Unsupported
  getRegistryId: IPaneCompositePartService['getRegistryId'] = unsupported
  @Unsupported
  getPartId: IPaneCompositePartService['getPartId'] = unsupported
}
registerSingleton(IPaneCompositePartService, PaneCompositePartService, InstantiationType.Eager)
registerSingleton(IUriIdentityService, UriIdentityService, InstantiationType.Delayed)
class TextFileService implements ITextFileService {
  _serviceBrand: undefined
  @Unsupported
  resolveDecoding: ITextFileService['resolveDecoding'] = unsupported
  @Unsupported
  resolveEncoding: ITextFileService['resolveEncoding'] = unsupported
  @Unsupported
  validateDetectedEncoding: ITextFileService['validateDetectedEncoding'] = unsupported
  @Unsupported
  getEncoding: ITextFileService['getEncoding'] = unsupported
  @Unsupported
  get files(): ITextFileService['files'] {
    return unsupported()
  }
  @Unsupported
  get untitled(): ITextFileService['untitled'] {
    return unsupported()
  }
  @Unsupported
  get encoding(): ITextFileService['encoding'] {
    return unsupported()
  }
  @Unsupported
  isDirty: ITextFileService['isDirty'] = unsupported
  @Unsupported
  save: ITextFileService['save'] = unsupported
  @Unsupported
  saveAs: ITextFileService['saveAs'] = unsupported
  @Unsupported
  revert: ITextFileService['revert'] = unsupported
  @Unsupported
  read: ITextFileService['read'] = unsupported
  @Unsupported
  readStream: ITextFileService['readStream'] = unsupported
  @Unsupported
  write: ITextFileService['write'] = unsupported
  @Unsupported
  create: ITextFileService['create'] = unsupported
  @Unsupported
  getEncodedReadable: ITextFileService['getEncodedReadable'] = unsupported
  @Unsupported
  getDecodedStream: ITextFileService['getDecodedStream'] = unsupported
  @Unsupported
  dispose: ITextFileService['dispose'] = unsupported
}

registerSingleton(ITextFileService, TextFileService, InstantiationType.Eager)
class FileService implements IFileService {
  readonly _serviceBrand: IFileService['_serviceBrand'] = undefined
  onDidChangeFileSystemProviderRegistrations: IFileService['onDidChangeFileSystemProviderRegistrations'] =
    Event.None
  onDidChangeFileSystemProviderCapabilities: IFileService['onDidChangeFileSystemProviderCapabilities'] =
    Event.None
  onWillActivateFileSystemProvider: IFileService['onWillActivateFileSystemProvider'] = Event.None
  registerProvider: IFileService['registerProvider'] = () => Disposable.None
  getProvider: IFileService['getProvider'] = function () {
    return undefined
  }
  activateProvider: IFileService['activateProvider'] = async () => {}
  canHandleResource: IFileService['canHandleResource'] = async () => false
  hasProvider: IFileService['hasProvider'] = () => false
  hasCapability: IFileService['hasCapability'] = () => false
  listCapabilities: IFileService['listCapabilities'] = () => []
  onDidFilesChange: IFileService['onDidFilesChange'] = Event.None
  onDidRunOperation: IFileService['onDidRunOperation'] = Event.None
  @Unsupported
  resolve: IFileService['resolve'] = unsupported
  @Unsupported
  resolveAll: IFileService['resolveAll'] = unsupported
  @Unsupported
  stat: IFileService['stat'] = unsupported
  exists: IFileService['exists'] = async () => false
  @Unsupported
  readFile: IFileService['readFile'] = unsupported
  @Unsupported
  readFileStream: IFileService['readFileStream'] = unsupported
  @Unsupported
  writeFile: IFileService['writeFile'] = unsupported
  @Unsupported
  move: IFileService['move'] = unsupported
  @Unsupported
  canMove: IFileService['canMove'] = unsupported
  @Unsupported
  copy: IFileService['copy'] = unsupported
  @Unsupported
  canCopy: IFileService['canCopy'] = unsupported
  @Unsupported
  cloneFile: IFileService['cloneFile'] = unsupported
  @Unsupported
  createFile: IFileService['createFile'] = unsupported
  @Unsupported
  canCreateFile: IFileService['canCreateFile'] = unsupported
  @Unsupported
  createFolder: IFileService['createFolder'] = unsupported
  @Unsupported
  del: IFileService['del'] = unsupported
  @Unsupported
  canDelete: IFileService['canDelete'] = unsupported
  onDidWatchError: IFileService['onDidWatchError'] = Event.None
  @Unsupported
  watch: IFileService['watch'] = unsupported
  @Unsupported
  createWatcher: IFileService['createWatcher'] = unsupported
  realpath: IFileService['realpath'] = async () => {
    return undefined
  }
  dispose: IFileService['dispose'] = () => {
    // ignore
  }
}
registerSingleton(IFileService, FileService, InstantiationType.Eager)

class BrowserResourceService implements IBrowserResourceService {
  _serviceBrand: undefined
  registerScheme: IBrowserResourceService['registerScheme'] = () => Disposable.None
  resolve: IBrowserResourceService['resolve'] = () => undefined
  read: IBrowserResourceService['read'] = async () => undefined
}
registerSingleton(IBrowserResourceService, BrowserResourceService, InstantiationType.Delayed)
class EmptyEditorGroup implements IEditorGroup, IEditorGroupView {
  isOpeningEditor: IEditorGroupView['isOpeningEditor'] = false
  selectedEditors: IEditorGroup['selectedEditors'] = []
  isSelected: IEditorGroup['isSelected'] = () => false
  @Unsupported
  setSelection: IEditorGroup['setSelection'] = unsupported
  isTransient: IEditorGroup['isTransient'] = () => false
  windowId: IEditorGroup['windowId'] = mainWindow.vscodeWindowId
  @Unsupported
  get groupsView(): IEditorGroupView['groupsView'] {
    return unsupported()
  }
  notifyLabelChanged: IEditorGroupView['notifyLabelChanged'] = (): void => {}
  @Unsupported
  createEditorActions: IEditorGroup['createEditorActions'] = unsupported
  onDidFocus: IEditorGroupView['onDidFocus'] = Event.None
  onDidOpenEditorFail: IEditorGroupView['onDidOpenEditorFail'] = Event.None
  whenRestored: IEditorGroupView['whenRestored'] = Promise.resolve()
  @Unsupported
  get titleHeight(): IEditorGroupView['titleHeight'] {
    return unsupported()
  }
  disposed: IEditorGroupView['disposed'] = false
  @Unsupported
  setActive: IEditorGroupView['setActive'] = unsupported
  @Unsupported
  notifyIndexChanged: IEditorGroupView['notifyIndexChanged'] = unsupported
  @Unsupported
  relayout: IEditorGroupView['relayout'] = unsupported
  @Unsupported
  dispose: IEditorGroupView['dispose'] = unsupported
  @Unsupported
  toJSON: IEditorGroupView['toJSON'] = unsupported
  preferredWidth?: number | undefined
  preferredHeight?: number | undefined
  @Unsupported
  get element(): IEditorGroupView['element'] {
    return unsupported()
  }
  minimumWidth: IEditorGroupView['minimumWidth'] = 0
  maximumWidth: IEditorGroupView['maximumWidth'] = Number.POSITIVE_INFINITY
  minimumHeight: IEditorGroupView['minimumHeight'] = 0
  maximumHeight: IEditorGroupView['maximumHeight'] = Number.POSITIVE_INFINITY
  onDidChange: IEditorGroupView['onDidChange'] = Event.None
  @Unsupported
  layout: IEditorGroupView['layout'] = unsupported
  onDidModelChange: IEditorGroup['onDidModelChange'] = Event.None
  onWillDispose: IEditorGroup['onWillDispose'] = Event.None
  onDidActiveEditorChange: IEditorGroup['onDidActiveEditorChange'] = Event.None
  onWillCloseEditor: IEditorGroup['onWillCloseEditor'] = Event.None
  onDidCloseEditor: IEditorGroup['onDidCloseEditor'] = Event.None
  onWillMoveEditor: IEditorGroup['onWillMoveEditor'] = Event.None
  onWillOpenEditor: IEditorGroupView['onWillOpenEditor'] = Event.None
  id: IEditorGroup['id'] = 0
  index: IEditorGroup['index'] = 0
  label: IEditorGroup['label'] = 'main'
  ariaLabel: IEditorGroup['ariaLabel'] = 'main'
  activeEditorPane: IEditorGroup['activeEditorPane'] = undefined
  activeEditor: IEditorGroup['activeEditor'] = null
  previewEditor: IEditorGroup['previewEditor'] = null
  count: IEditorGroup['count'] = 0
  isEmpty: IEditorGroup['isEmpty'] = false
  isLocked: IEditorGroup['isLocked'] = false
  stickyCount: IEditorGroup['stickyCount'] = 0
  editors: IEditorGroup['editors'] = []
  get scopedContextKeyService(): IEditorGroup['scopedContextKeyService'] {
    return StandaloneServices.get(IContextKeyService)
  }
  getEditors: IEditorGroup['getEditors'] = () => []
  findEditors: IEditorGroup['findEditors'] = () => []
  getEditorByIndex: IEditorGroup['getEditorByIndex'] = () => undefined
  @Unsupported
  getIndexOfEditor: IEditorGroup['getIndexOfEditor'] = unsupported
  @Unsupported
  openEditor: IEditorGroup['openEditor'] = unsupported
  @Unsupported
  openEditors: IEditorGroup['openEditors'] = unsupported
  isPinned: IEditorGroup['isPinned'] = () => false
  isSticky: IEditorGroup['isSticky'] = () => false
  isActive: IEditorGroup['isActive'] = () => false
  contains: IEditorGroup['contains'] = () => false
  @Unsupported
  moveEditor: IEditorGroup['moveEditor'] = unsupported
  @Unsupported
  moveEditors: IEditorGroup['moveEditors'] = unsupported
  @Unsupported
  copyEditor: IEditorGroup['copyEditor'] = unsupported
  @Unsupported
  copyEditors: IEditorGroup['copyEditors'] = unsupported
  @Unsupported
  closeEditor: IEditorGroup['closeEditor'] = unsupported
  @Unsupported
  closeEditors: IEditorGroup['closeEditors'] = unsupported
  @Unsupported
  closeAllEditors: IEditorGroup['closeAllEditors'] = unsupported
  @Unsupported
  replaceEditors: IEditorGroup['replaceEditors'] = unsupported
  pinEditor: IEditorGroup['pinEditor'] = () => {}
  stickEditor: IEditorGroup['stickEditor'] = () => {}
  unstickEditor: IEditorGroup['unstickEditor'] = () => {}
  lock: IEditorGroup['lock'] = () => {}
  focus: IEditorGroup['focus'] = (): void => {
    // ignore
  }
  @Unsupported
  isFirst: IEditorGroup['isFirst'] = unsupported
  @Unsupported
  isLast: IEditorGroup['isLast'] = unsupported
}
const fakeActiveGroup = new EmptyEditorGroup()
class EmptyEditorPart implements IEditorPart {
  supportsSplitting: IEditorPart['supportsSplitting'] = false
  onWillDispose: IEditorPart['onWillDispose'] = Event.None
  windowId: IEditorPart['windowId'] = mainWindow.vscodeWindowId
  hasMaximizedGroup: IEditorPart['hasMaximizedGroup'] = () => false
  onDidFocus: IEditorPart['onDidFocus'] = Event.None
  onDidLayout: IEditorPart['onDidLayout'] = Event.None
  onDidScroll: IEditorPart['onDidScroll'] = Event.None
  @Unsupported
  get contentDimension(): IEditorPart['contentDimension'] {
    return unsupported()
  }
  isReady: IEditorPart['isReady'] = true
  whenReady: IEditorPart['whenReady'] = Promise.resolve()
  whenRestored: IEditorPart['whenRestored'] = Promise.resolve()
  hasRestorableState: IEditorPart['hasRestorableState'] = false
  @Unsupported
  centerLayout: IEditorPart['centerLayout'] = unsupported
  @Unsupported
  isLayoutCentered: IEditorPart['isLayoutCentered'] = unsupported
  @Unsupported
  enforcePartOptions: IEditorPart['enforcePartOptions'] = unsupported
  onDidChangeActiveGroup: IEditorPart['onDidChangeActiveGroup'] = Event.None
  onDidAddGroup: IEditorPart['onDidAddGroup'] = Event.None
  onDidRemoveGroup: IEditorPart['onDidRemoveGroup'] = Event.None
  onDidMoveGroup: IEditorPart['onDidMoveGroup'] = Event.None
  onDidActivateGroup: IEditorPart['onDidActivateGroup'] = Event.None
  onDidChangeGroupIndex: IEditorPart['onDidChangeGroupIndex'] = Event.None
  onDidChangeGroupLocked: IEditorPart['onDidChangeGroupLocked'] = Event.None
  onDidChangeGroupMaximized: IEditorPart['onDidChangeGroupMaximized'] = Event.None
  activeGroup: IEditorPart['activeGroup'] = fakeActiveGroup
  @Unsupported
  get sideGroup(): IEditorPart['sideGroup'] {
    return unsupported()
  }
  groups: IEditorPart['groups'] = [fakeActiveGroup]
  count: IEditorPart['count'] = 0
  orientation: IEditorPart['orientation'] = GroupOrientation.HORIZONTAL
  getGroups: IEditorPart['getGroups'] = () => []
  getGroup: IEditorPart['getGroup'] = () => undefined
  @Unsupported
  activateGroup: IEditorPart['activateGroup'] = unsupported
  @Unsupported
  getSize: IEditorPart['getSize'] = unsupported
  @Unsupported
  setSize: IEditorPart['setSize'] = unsupported
  @Unsupported
  arrangeGroups: IEditorPart['arrangeGroups'] = unsupported
  @Unsupported
  toggleMaximizeGroup: IEditorPart['toggleMaximizeGroup'] = unsupported
  @Unsupported
  toggleExpandGroup: IEditorPart['toggleExpandGroup'] = unsupported
  @Unsupported
  applyLayout: IEditorPart['applyLayout'] = unsupported
  @Unsupported
  getLayout: IEditorPart['getLayout'] = unsupported
  @Unsupported
  setGroupOrientation: IEditorPart['setGroupOrientation'] = unsupported
  findGroup: IEditorPart['findGroup'] = () => undefined
  @Unsupported
  addGroup: IEditorPart['addGroup'] = unsupported
  @Unsupported
  removeGroup: IEditorPart['removeGroup'] = unsupported
  @Unsupported
  moveGroup: IEditorPart['moveGroup'] = unsupported
  @Unsupported
  mergeGroup: IEditorPart['mergeGroup'] = unsupported
  @Unsupported
  mergeAllGroups: IEditorPart['mergeAllGroups'] = unsupported
  @Unsupported
  copyGroup: IEditorPart['copyGroup'] = unsupported
  partOptions: IEditorPart['partOptions'] = DEFAULT_EDITOR_PART_OPTIONS
  onDidChangeEditorPartOptions: IEditorPart['onDidChangeEditorPartOptions'] = Event.None
  @Unsupported
  createEditorDropTarget: IEditorPart['createEditorDropTarget'] = unsupported
}
class EmptyEditorGroupsService implements IEditorGroupsService {
  @Unsupported
  createEditorPart: IEditorGroupsService['createEditorPart'] = unsupported
  isApplyingWorkingSet: IEditorGroupsService['isApplyingWorkingSet'] = false
  onDidChangeApplyingWorkingSet: IEditorGroupsService['onDidChangeApplyingWorkingSet'] = Event.None
  resolveWorkingSet: IEditorGroupsService['resolveWorkingSet'] = () => undefined
  supportsSplitting: IEditorGroupsService['supportsSplitting'] = false
  activeModalEditorPart: IModalEditorPart | undefined
  @Unsupported
  getScopedInstantiationService: IEditorGroupsService['getScopedInstantiationService'] = unsupported
  registerContextKeyProvider: IEditorGroupsService['registerContextKeyProvider'] = () =>
    Disposable.None
  @Unsupported
  saveWorkingSet: IEditorGroupsService['saveWorkingSet'] = unsupported
  @Unsupported
  getWorkingSets: IEditorGroupsService['getWorkingSets'] = unsupported
  @Unsupported
  applyWorkingSet: IEditorGroupsService['applyWorkingSet'] = unsupported
  @Unsupported
  deleteWorkingSet: IEditorGroupsService['deleteWorkingSet'] = unsupported
  onDidCreateAuxiliaryEditorPart: IEditorGroupsService['onDidCreateAuxiliaryEditorPart'] =
    Event.None
  mainPart: IEditorGroupsService['mainPart'] = new EmptyEditorPart()
  parts: IEditorGroupsService['parts'] = [this.mainPart]
  @Unsupported
  getPart: IEditorGroupsService['getPart'] = unsupported
  @Unsupported
  createAuxiliaryEditorPart: IEditorGroupsService['createAuxiliaryEditorPart'] = unsupported
  onDidChangeGroupMaximized: IEditorGroupsService['onDidChangeGroupMaximized'] = Event.None
  @Unsupported
  toggleMaximizeGroup: IEditorGroupsService['toggleMaximizeGroup'] = unsupported
  @Unsupported
  toggleExpandGroup: IEditorGroupsService['toggleExpandGroup'] = unsupported
  partOptions: IEditorGroupsService['partOptions'] = DEFAULT_EDITOR_PART_OPTIONS
  @Unsupported
  createEditorDropTarget: IEditorGroupsService['createEditorDropTarget'] = unsupported
  readonly _serviceBrand: IEditorGroupsService['_serviceBrand'] = undefined
  @Unsupported
  getLayout: IEditorGroupsService['getLayout'] = unsupported
  onDidChangeActiveGroup: IEditorGroupsService['onDidChangeActiveGroup'] = Event.None
  onDidAddGroup: IEditorGroupsService['onDidAddGroup'] = Event.None
  onDidRemoveGroup: IEditorGroupsService['onDidRemoveGroup'] = Event.None
  onDidMoveGroup: IEditorGroupsService['onDidMoveGroup'] = Event.None
  onDidActivateGroup: IEditorGroupsService['onDidActivateGroup'] = Event.None
  onDidChangeGroupIndex: IEditorGroupsService['onDidChangeGroupIndex'] = Event.None
  onDidChangeGroupLocked: IEditorGroupsService['onDidChangeGroupLocked'] = Event.None
  activeGroup: IEditorGroupsService['activeGroup'] = fakeActiveGroup
  @Unsupported
  get sideGroup(): IEditorGroupsService['sideGroup'] {
    return unsupported()
  }
  groups: IEditorGroupsService['groups'] = [fakeActiveGroup]
  count: IEditorGroupsService['count'] = 0
  orientation: IEditorGroupsService['orientation'] = GroupOrientation.HORIZONTAL
  isReady: IEditorGroupsService['isReady'] = false
  whenReady: IEditorGroupsService['whenReady'] = Promise.resolve()
  whenRestored: IEditorGroupsService['whenRestored'] = Promise.resolve()
  hasRestorableState: IEditorGroupsService['hasRestorableState'] = false
  getGroups: IEditorGroupsService['getGroups'] = (): never[] => []
  getGroup: IEditorGroupsService['getGroup'] = (): undefined => undefined
  @Unsupported
  activateGroup: IEditorGroupsService['activateGroup'] = unsupported
  @Unsupported
  getSize: IEditorGroupsService['getSize'] = unsupported
  @Unsupported
  setSize: IEditorGroupsService['setSize'] = unsupported
  @Unsupported
  arrangeGroups: IEditorGroupsService['arrangeGroups'] = unsupported
  @Unsupported
  applyLayout: IEditorGroupsService['applyLayout'] = unsupported
  @Unsupported
  setGroupOrientation: IEditorGroupsService['setGroupOrientation'] = unsupported
  findGroup: IEditorGroupsService['findGroup'] = (): undefined => undefined
  @Unsupported
  addGroup: IEditorGroupsService['addGroup'] = unsupported
  @Unsupported
  removeGroup: IEditorGroupsService['removeGroup'] = unsupported
  @Unsupported
  moveGroup: IEditorGroupsService['moveGroup'] = unsupported
  @Unsupported
  mergeGroup: IEditorGroupsService['mergeGroup'] = unsupported
  @Unsupported
  mergeAllGroups: IEditorGroupsService['mergeAllGroups'] = unsupported
  @Unsupported
  copyGroup: IEditorGroupsService['copyGroup'] = unsupported
  onDidChangeEditorPartOptions: IEditorGroupsService['onDidChangeEditorPartOptions'] = Event.None
  @Unsupported
  enforcePartOptions: IEditorGroupsService['enforcePartOptions'] = unsupported
  @Unsupported
  createModalEditorPart: IEditorGroupsService['createModalEditorPart'] = unsupported
}
registerSingleton(IEditorGroupsService, EmptyEditorGroupsService, InstantiationType.Eager)
class BannerService implements IBannerService {
  _serviceBrand: undefined
  focus: IBannerService['focus'] = (): void => {}
  focusNextAction: IBannerService['focusNextAction'] = (): void => {}
  focusPreviousAction: IBannerService['focusPreviousAction'] = (): void => {}
  hide: IBannerService['hide'] = (): void => {}
  show: IBannerService['show'] = (): void => {}
}
registerSingleton(IBannerService, BannerService, InstantiationType.Eager)
class TitleService implements ITitleService {
  _serviceBrand: undefined
  @Unsupported
  getPart: ITitleService['getPart'] = unsupported
  @Unsupported
  createAuxiliaryTitlebarPart: ITitleService['createAuxiliaryTitlebarPart'] = unsupported
  @Unsupported
  dispose: ITitleService['dispose'] = unsupported
  onMenubarVisibilityChange: ITitleService['onMenubarVisibilityChange'] = Event.None
  updateProperties: ITitleService['updateProperties'] = (): void => {}
  registerVariables: ITitleService['registerVariables'] = () => {}
  @Unsupported
  get windowTitle(): ITitleService['windowTitle'] {
    return unsupported()
  }
}
registerSingleton(ITitleService, TitleService, InstantiationType.Eager)
class WorkingCopyFileService implements IWorkingCopyFileService {
  _serviceBrand: undefined
  onWillRunWorkingCopyFileOperation: IWorkingCopyFileService['onWillRunWorkingCopyFileOperation'] =
    Event.None
  onDidFailWorkingCopyFileOperation: IWorkingCopyFileService['onDidFailWorkingCopyFileOperation'] =
    Event.None
  onDidRunWorkingCopyFileOperation: IWorkingCopyFileService['onDidRunWorkingCopyFileOperation'] =
    Event.None
  @Unsupported
  addFileOperationParticipant: IWorkingCopyFileService['addFileOperationParticipant'] = unsupported
  hasSaveParticipants: IWorkingCopyFileService['hasSaveParticipants'] = false
  @Unsupported
  addSaveParticipant: IWorkingCopyFileService['addSaveParticipant'] = unsupported
  @Unsupported
  runSaveParticipants: IWorkingCopyFileService['runSaveParticipants'] = unsupported
  @Unsupported
  create: IWorkingCopyFileService['create'] = unsupported
  @Unsupported
  createFolder: IWorkingCopyFileService['createFolder'] = unsupported
  @Unsupported
  move: IWorkingCopyFileService['move'] = unsupported
  @Unsupported
  copy: IWorkingCopyFileService['copy'] = unsupported
  @Unsupported
  delete: IWorkingCopyFileService['delete'] = unsupported
  registerWorkingCopyProvider: IWorkingCopyFileService['registerWorkingCopyProvider'] = () =>
    Disposable.None
  getDirty: IWorkingCopyFileService['getDirty'] = () => []
}
registerSingleton(IWorkingCopyFileService, WorkingCopyFileService, InstantiationType.Eager)
class PathService implements IPathService {
  _serviceBrand: undefined
  @Unsupported
  get path(): IPathService['path'] {
    return unsupported()
  }
  defaultUriScheme: IPathService['defaultUriScheme'] = 'file'
  @Unsupported
  fileURI: IPathService['fileURI'] = unsupported
  @Unsupported
  userHome: IPathService['userHome'] = unsupported
  @Unsupported
  hasValidBasename: IPathService['hasValidBasename'] = unsupported
  resolvedUserHome: IPathService['resolvedUserHome'] = undefined
  getOperatingSystem: IPathService['getOperatingSystem'] = async () => undefined
  getPath: IPathService['getPath'] = async () => undefined
  registerPathProvider: IPathService['registerPathProvider'] = () => Disposable.None
}
registerSingleton(IPathService, PathService, InstantiationType.Delayed)
class ProductService implements IProductService {
  readonly _serviceBrand: IProductService['_serviceBrand'] = undefined
  version: IProductService['version'] = 'unknown'
  commit: IProductService['commit'] = 'unknown'
  quality: IProductService['quality'] = 'oss'
  nameShort: IProductService['nameShort'] = 'Code - OSS Dev'
  nameLong: IProductService['nameLong'] = 'Code - OSS Dev'
  applicationName: IProductService['applicationName'] = 'code-oss'
  dataFolderName: IProductService['dataFolderName'] = '.vscode-oss'
  sharedDataFolderName: IProductService['sharedDataFolderName'] = '.vscode-oss-shared'
  urlProtocol: IProductService['urlProtocol'] = 'code-oss'
  reportIssueUrl: IProductService['reportIssueUrl'] =
    'https://github.com/microsoft/vscode/issues/new'
  licenseUrl: IProductService['licenseUrl'] =
    'https://github.com/microsoft/vscode/blob/main/LICENSE.txt'
  serverApplicationName: IProductService['serverApplicationName'] = 'code-server-oss'
  extensionProperties: IProductService['extensionProperties'] = {}
  builtInExtensionsEnabledWithAutoUpdates: IProductService['builtInExtensionsEnabledWithAutoUpdates'] =
    []
}
registerSingleton(IProductService, ProductService, InstantiationType.Eager)
class ExtensionTipsService implements IExtensionTipsService {
  readonly _serviceBrand: IExtensionTipsService['_serviceBrand'] = undefined
  getConfigBasedTips: IExtensionTipsService['getConfigBasedTips'] = async () => []
  getImportantExecutableBasedTips: IExtensionTipsService['getImportantExecutableBasedTips'] =
    async () => []
  getOtherExecutableBasedTips: IExtensionTipsService['getOtherExecutableBasedTips'] = async () => []
}
registerSingleton(IExtensionTipsService, ExtensionTipsService, InstantiationType.Eager)
class LanguageStatusService implements ILanguageStatusService {
  _serviceBrand: undefined
  onDidChange: ILanguageStatusService['onDidChange'] = Event.None
  @Unsupported
  addStatus: ILanguageStatusService['addStatus'] = unsupported
  @Unsupported
  getLanguageStatus: ILanguageStatusService['getLanguageStatus'] = unsupported
}
registerSingleton(ILanguageStatusService, LanguageStatusService, InstantiationType.Delayed)
class HostService implements IHostService {
  _serviceBrand: undefined
  getNativeWindowHandle: IHostService['getNativeWindowHandle'] = async () => undefined
  getScreenshot: IHostService['getScreenshot'] = async () => undefined
  onDidChangeFullScreen: IHostService['onDidChangeFullScreen'] = Event.None
  onDidChangeFocus: IHostService['onDidChangeFocus'] = Event.None
  hasFocus: IHostService['hasFocus'] = false
  hadLastFocus: IHostService['hadLastFocus'] = async () => false
  @Unsupported
  focus: IHostService['focus'] = unsupported
  onDidChangeActiveWindow: IHostService['onDidChangeActiveWindow'] = Event.None
  @Unsupported
  openWindow: IHostService['openWindow'] = unsupported
  @Unsupported
  toggleFullScreen: IHostService['toggleFullScreen'] = unsupported
  @Unsupported
  moveTop: IHostService['moveTop'] = unsupported
  @Unsupported
  getCursorScreenPoint: IHostService['getCursorScreenPoint'] = unsupported
  @Unsupported
  restart: IHostService['restart'] = unsupported
  @Unsupported
  reload: IHostService['reload'] = unsupported
  @Unsupported
  close: IHostService['close'] = unsupported
  @Unsupported
  withExpectedShutdown: IHostService['withExpectedShutdown'] = unsupported

  getWindows: IHostService['getWindows'] = async () => []
  @Unsupported
  setWindowDimmed: IHostService['setWindowDimmed'] = unsupported
  @Unsupported
  showToast: IHostService['showToast'] = unsupported
  @Unsupported
  shutdown: IHostService['shutdown'] = unsupported
}
registerSingleton(IHostService, HostService, InstantiationType.Eager)
class LifecycleService extends AbstractLifecycleService {
  @Unsupported
  shutdown(): never {
    unsupported()
  }
}
registerSingleton(ILifecycleService, LifecycleService, InstantiationType.Eager)
class LanguageDetectionService implements ILanguageDetectionService {
  _serviceBrand: undefined
  isEnabledForLanguage: ILanguageDetectionService['isEnabledForLanguage'] = (): boolean => {
    return false
  }
  detectLanguage: ILanguageDetectionService['detectLanguage'] = async (): Promise<
    string | undefined
  > => {
    return undefined
  }
}
registerSingleton(ILanguageDetectionService, LanguageDetectionService, InstantiationType.Eager)
registerSingleton(IExtensionService, NullExtensionService, InstantiationType.Eager)
class KeyboardLayoutService implements IKeyboardLayoutService {
  _serviceBrand: undefined
  onDidChangeKeyboardLayout: IKeyboardLayoutService['onDidChangeKeyboardLayout'] = Event.None
  getRawKeyboardMapping: IKeyboardLayoutService['getRawKeyboardMapping'] = () => null
  getCurrentKeyboardLayout: IKeyboardLayoutService['getCurrentKeyboardLayout'] = () => null
  getAllKeyboardLayouts: IKeyboardLayoutService['getAllKeyboardLayouts'] = () => []
  getKeyboardMapper: IKeyboardLayoutService['getKeyboardMapper'] = () =>
    new FallbackKeyboardMapper(false, OS)
  validateCurrentKeyboardMapping: IKeyboardLayoutService['validateCurrentKeyboardMapping'] =
    () => {}
}
registerSingleton(IKeyboardLayoutService, KeyboardLayoutService, InstantiationType.Delayed)
class NullUserDataInitializationService implements IUserDataInitializationService {
  _serviceBrand: undefined
  requiresInitialization: IUserDataInitializationService['requiresInitialization'] =
    async (): Promise<boolean> => {
      return false
    }
  whenInitializationFinished: IUserDataInitializationService['whenInitializationFinished'] =
    async (): Promise<void> => {}
  initializeRequiredResources: IUserDataInitializationService['initializeRequiredResources'] =
    async (): Promise<void> => {}
  initializeInstalledExtensions: IUserDataInitializationService['initializeInstalledExtensions'] =
    async (): Promise<void> => {}
  initializeOtherResources: IUserDataInitializationService['initializeOtherResources'] =
    async (): Promise<void> => {}
}
registerSingleton(
  IUserDataInitializationService,
  NullUserDataInitializationService,
  InstantiationType.Eager
)
class HostColorSchemeService implements IHostColorSchemeService {
  _serviceBrand: undefined
  dark: IHostColorSchemeService['dark'] = false
  highContrast: IHostColorSchemeService['highContrast'] = false
  onDidChangeColorScheme: IHostColorSchemeService['onDidChangeColorScheme'] = Event.None
}
registerSingleton(IHostColorSchemeService, HostColorSchemeService, InstantiationType.Eager)
class PreferencesService implements IPreferencesService {
  _serviceBrand: undefined
  constructor(
    @IUserDataProfileService
    protected readonly profileService: IUserDataProfileService
  ) {}
  onDidDefaultSettingsContentChanged: IPreferencesService['onDidDefaultSettingsContentChanged'] =
    Event.None
  getDefaultSettingsContent: IPreferencesService['getDefaultSettingsContent'] = () => undefined
  hasDefaultSettingsContent: IPreferencesService['hasDefaultSettingsContent'] = () => false
  getSetting: IPreferencesService['getSetting'] = () => undefined
  userSettingsResource: IPreferencesService['userSettingsResource'] =
    this.profileService.currentProfile.settingsResource
  workspaceSettingsResource: IPreferencesService['workspaceSettingsResource'] = null
  @Unsupported
  getFolderSettingsResource: IPreferencesService['getFolderSettingsResource'] = unsupported
  @Unsupported
  createPreferencesEditorModel: IPreferencesService['createPreferencesEditorModel'] = unsupported
  @Unsupported
  createSettings2EditorModel: IPreferencesService['createSettings2EditorModel'] = unsupported
  @Unsupported
  openRawDefaultSettings: IPreferencesService['openRawDefaultSettings'] = unsupported
  @Unsupported
  openSettings: IPreferencesService['openSettings'] = unsupported
  @Unsupported
  openUserSettings: IPreferencesService['openUserSettings'] = unsupported
  @Unsupported
  openRemoteSettings: IPreferencesService['openRemoteSettings'] = unsupported
  @Unsupported
  openWorkspaceSettings: IPreferencesService['openWorkspaceSettings'] = unsupported
  @Unsupported
  openFolderSettings: IPreferencesService['openFolderSettings'] = unsupported
  @Unsupported
  openGlobalKeybindingSettings: IPreferencesService['openGlobalKeybindingSettings'] = unsupported
  @Unsupported
  openDefaultKeybindingsFile: IPreferencesService['openDefaultKeybindingsFile'] = unsupported
  @Unsupported
  getEditableSettingsURI: IPreferencesService['getEditableSettingsURI'] = unsupported
  @Unsupported
  createSplitJsonEditorInput: IPreferencesService['createSplitJsonEditorInput'] = unsupported
  @Unsupported
  openApplicationSettings: IPreferencesService['openApplicationSettings'] = unsupported
  @Unsupported
  openLanguageSpecificSettings: IPreferencesService['openLanguageSpecificSettings'] = unsupported
  openPreferences: IPreferencesService['openPreferences'] = async () => undefined
}
registerSingleton(IPreferencesService, PreferencesService, InstantiationType.Eager)
class NullTextMateService implements ITextMateTokenizationService {
  _serviceBrand: undefined
  @Unsupported
  startDebugMode: ITextMateTokenizationService['startDebugMode'] = unsupported
  @Unsupported
  createTokenizer: ITextMateTokenizationService['createTokenizer'] = unsupported
}
registerSingleton(ITextMateTokenizationService, NullTextMateService, InstantiationType.Eager)
class UserDataProfilesService implements IUserDataProfilesService {
  constructor(
    @IUserDataProfileService
    protected readonly profileService: IUserDataProfileService
  ) {}
  _serviceBrand: undefined
  onDidResetWorkspaces: IUserDataProfilesService['onDidResetWorkspaces'] = Event.None
  @Unsupported
  createNamedProfile: IUserDataProfilesService['createNamedProfile'] = unsupported
  @Unsupported
  createTransientProfile: IUserDataProfilesService['createTransientProfile'] = unsupported
  @Unsupported
  resetWorkspaces: IUserDataProfilesService['resetWorkspaces'] = unsupported
  @Unsupported
  cleanUp: IUserDataProfilesService['cleanUp'] = unsupported
  @Unsupported
  cleanUpTransientProfiles: IUserDataProfilesService['cleanUpTransientProfiles'] = unsupported
  @Unsupported
  get profilesHome(): IUserDataProfilesService['profilesHome'] {
    return unsupported()
  }
  defaultProfile: IUserDataProfilesService['defaultProfile'] = this.profileService.currentProfile
  onDidChangeProfiles: IUserDataProfilesService['onDidChangeProfiles'] = Event.None
  profiles: IUserDataProfilesService['profiles'] = [this.profileService.currentProfile]
  @Unsupported
  createProfile: IUserDataProfilesService['createProfile'] = unsupported
  @Unsupported
  updateProfile: IUserDataProfilesService['updateProfile'] = unsupported
  @Unsupported
  setProfileForWorkspace: IUserDataProfilesService['setProfileForWorkspace'] = unsupported
  @Unsupported
  removeProfile: IUserDataProfilesService['removeProfile'] = unsupported
}
registerSingleton(IUserDataProfilesService, UserDataProfilesService, InstantiationType.Eager)
class UserDataProfileStorageService implements IUserDataProfileStorageService {
  _serviceBrand: undefined
  onDidChange: IUserDataProfileStorageService['onDidChange'] = Event.None
  @Unsupported
  readStorageData: IUserDataProfileStorageService['readStorageData'] = unsupported
  @Unsupported
  updateStorageData: IUserDataProfileStorageService['updateStorageData'] = unsupported
  @Unsupported
  withProfileScopedStorageService: IUserDataProfileStorageService['withProfileScopedStorageService'] =
    unsupported
}
registerSingleton(
  IUserDataProfileStorageService,
  UserDataProfileStorageService,
  InstantiationType.Eager
)
class InjectedUserDataProfileService extends UserDataProfileService {
  constructor(
    @IEnvironmentService
    environmentService: IEnvironmentService
  ) {
    super({
      ...toUserDataProfile(
        '__default__profile__',
        'Default',
        environmentService.userRoamingDataHome,
        joinPath(environmentService.cacheHome, 'CachedProfilesData')
      ),
      isDefault: true
    })
  }
}
registerSingleton(IUserDataProfileService, InjectedUserDataProfileService, InstantiationType.Eager)
registerSingleton(IPolicyService, NullPolicyService, InstantiationType.Eager)
registerSingleton(IManagedSettingsService, NullManagedSettingsService, InstantiationType.Eager)
registerSingleton(
  INativeManagedSettingsService,
  NullNativeManagedSettingsService,
  InstantiationType.Eager
)
registerSingleton(
  IFileManagedSettingsService,
  NullFileManagedSettingsService,
  InstantiationType.Eager
)
class AccountPolicyGateService implements IAccountPolicyGateService {
  _serviceBrand: undefined
  whenInitialized: IAccountPolicyGateService['whenInitialized'] = async () => {}
  gateInfo: IAccountPolicyGateService['gateInfo'] = { state: AccountPolicyGateState.Inactive }
  onDidChangeGateInfo: IAccountPolicyGateService['onDidChangeGateInfo'] = Event.None
}
registerSingleton(IAccountPolicyGateService, AccountPolicyGateService, InstantiationType.Eager)
class SnippetsService implements ISnippetsService {
  _serviceBrand: undefined
  @Unsupported
  getSnippetFiles: ISnippetsService['getSnippetFiles'] = unsupported
  @Unsupported
  isEnabled: ISnippetsService['isEnabled'] = unsupported
  @Unsupported
  updateEnablement: ISnippetsService['updateEnablement'] = unsupported
  @Unsupported
  updateUsageTimestamp: ISnippetsService['updateUsageTimestamp'] = unsupported
  getSnippets: ISnippetsService['getSnippets'] = async () => []
  @Unsupported
  getSnippetsSync: ISnippetsService['getSnippetsSync'] = unsupported
}
registerSingleton(ISnippetsService, SnippetsService, InstantiationType.Eager)
const debugModel: IDebugModel = {
  getSession: () => undefined,
  getSessions: () => [],
  getBreakpoints: () => [],
  areBreakpointsActivated: () => false,
  getFunctionBreakpoints: () => [],
  getDataBreakpoints: () => [],
  getExceptionBreakpoints: () => [],
  getExceptionBreakpointsForSession: () => [],
  getInstructionBreakpoints: () => [],
  getWatchExpressions: () => [],
  onDidChangeBreakpoints: Event.None,
  onDidChangeCallStack: Event.None,
  onDidChangeWatchExpressions: Event.None,
  fetchCallstack: unsupported,
  getId: unsupported,
  registerBreakpointModes: unsupported,
  getBreakpointModes: () => [],
  onDidChangeWatchExpressionValue: Event.None
}
class FakeViewModel implements IViewModel {
  @Unsupported
  setVisualizedExpression: IViewModel['setVisualizedExpression'] = unsupported
  getVisualizedExpression: IViewModel['getVisualizedExpression'] = () => undefined
  onDidChangeVisualization: IViewModel['onDidChangeVisualization'] = Event.None
  @Unsupported
  getId: IViewModel['getId'] = unsupported
  readonly focusedSession: IViewModel['focusedSession'] = undefined
  readonly focusedThread: IViewModel['focusedThread'] = undefined
  readonly focusedStackFrame: IViewModel['focusedStackFrame'] = undefined
  @Unsupported
  getSelectedExpression: IViewModel['getSelectedExpression'] = unsupported
  @Unsupported
  setSelectedExpression: IViewModel['setSelectedExpression'] = unsupported
  @Unsupported
  updateViews: IViewModel['updateViews'] = unsupported
  @Unsupported
  isMultiSessionView: IViewModel['isMultiSessionView'] = unsupported
  onDidFocusSession: IViewModel['onDidFocusSession'] = Event.None
  onDidFocusStackFrame: IViewModel['onDidFocusStackFrame'] = Event.None
  onDidSelectExpression: IViewModel['onDidSelectExpression'] = Event.None
  onDidEvaluateLazyExpression: IViewModel['onDidEvaluateLazyExpression'] = Event.None
  onWillUpdateViews: IViewModel['onWillUpdateViews'] = Event.None
  onDidFocusThread: IViewModel['onDidFocusThread'] = Event.None
  @Unsupported
  evaluateLazyExpression: IViewModel['evaluateLazyExpression'] = unsupported
}
class FakeAdapterManager implements IAdapterManager {
  onDidRegisterDebugger: IAdapterManager['onDidRegisterDebugger'] = Event.None
  hasEnabledDebuggers: IAdapterManager['hasEnabledDebuggers'] = () => false
  @Unsupported
  getDebugAdapterDescriptor: IAdapterManager['getDebugAdapterDescriptor'] = unsupported
  @Unsupported
  getDebuggerLabel: IAdapterManager['getDebuggerLabel'] = unsupported
  someDebuggerInterestedInLanguage: IAdapterManager['someDebuggerInterestedInLanguage'] = () =>
    false
  getDebugger: IAdapterManager['getDebugger'] = () => undefined
  @Unsupported
  activateDebuggers: IAdapterManager['activateDebuggers'] = unsupported
  registerDebugAdapterFactory: IAdapterManager['registerDebugAdapterFactory'] = () =>
    Disposable.None
  @Unsupported
  createDebugAdapter: IAdapterManager['createDebugAdapter'] = unsupported
  registerDebugAdapterDescriptorFactory: IAdapterManager['registerDebugAdapterDescriptorFactory'] =
    () => Disposable.None
  unregisterDebugAdapterDescriptorFactory: IAdapterManager['unregisterDebugAdapterDescriptorFactory'] =
    () => {}
  @Unsupported
  substituteVariables: IAdapterManager['substituteVariables'] = unsupported
  @Unsupported
  runInTerminal: IAdapterManager['runInTerminal'] = unsupported
  @Unsupported
  getEnabledDebugger: IAdapterManager['getEnabledDebugger'] = unsupported
  @Unsupported
  guessDebugger: IAdapterManager['guessDebugger'] = unsupported
  onDidDebuggersExtPointRead: IAdapterManager['onDidDebuggersExtPointRead'] = Event.None
}
class DebugService implements IDebugService {
  _serviceBrand: undefined
  initializingOptions: IDebugService['initializingOptions'] = undefined
  @Unsupported
  sendBreakpoints: IDebugService['sendBreakpoints'] = unsupported
  @Unsupported
  updateDataBreakpoint: IDebugService['updateDataBreakpoint'] = unsupported
  @Unsupported
  get state(): IDebugService['state'] {
    return unsupported()
  }
  onDidChangeState: IDebugService['onDidChangeState'] = Event.None
  onDidNewSession: IDebugService['onDidNewSession'] = Event.None
  onWillNewSession: IDebugService['onWillNewSession'] = Event.None
  onDidEndSession: IDebugService['onDidEndSession'] = Event.None
  @Unsupported
  getConfigurationManager: IDebugService['getConfigurationManager'] = unsupported
  getAdapterManager: IDebugService['getAdapterManager'] = () => new FakeAdapterManager()
  @Unsupported
  focusStackFrame: IDebugService['focusStackFrame'] = unsupported
  @Unsupported
  canSetBreakpointsIn: IDebugService['canSetBreakpointsIn'] = unsupported
  @Unsupported
  addBreakpoints: IDebugService['addBreakpoints'] = unsupported
  @Unsupported
  updateBreakpoints: IDebugService['updateBreakpoints'] = unsupported
  @Unsupported
  enableOrDisableBreakpoints: IDebugService['enableOrDisableBreakpoints'] = unsupported
  @Unsupported
  setBreakpointsActivated: IDebugService['setBreakpointsActivated'] = unsupported
  @Unsupported
  removeBreakpoints: IDebugService['removeBreakpoints'] = unsupported
  @Unsupported
  addFunctionBreakpoint: IDebugService['addFunctionBreakpoint'] = unsupported
  @Unsupported
  updateFunctionBreakpoint: IDebugService['updateFunctionBreakpoint'] = unsupported
  @Unsupported
  removeFunctionBreakpoints: IDebugService['removeFunctionBreakpoints'] = unsupported
  @Unsupported
  addDataBreakpoint: IDebugService['addDataBreakpoint'] = unsupported
  @Unsupported
  removeDataBreakpoints: IDebugService['removeDataBreakpoints'] = unsupported
  @Unsupported
  addInstructionBreakpoint: IDebugService['addInstructionBreakpoint'] = unsupported
  @Unsupported
  removeInstructionBreakpoints: IDebugService['removeInstructionBreakpoints'] = unsupported
  @Unsupported
  setExceptionBreakpointCondition: IDebugService['setExceptionBreakpointCondition'] = unsupported
  @Unsupported
  setExceptionBreakpointsForSession: IDebugService['setExceptionBreakpointsForSession'] =
    unsupported
  @Unsupported
  sendAllBreakpoints: IDebugService['sendAllBreakpoints'] = unsupported
  @Unsupported
  addWatchExpression: IDebugService['addWatchExpression'] = unsupported
  @Unsupported
  renameWatchExpression: IDebugService['renameWatchExpression'] = unsupported
  @Unsupported
  moveWatchExpression: IDebugService['moveWatchExpression'] = unsupported
  @Unsupported
  removeWatchExpressions: IDebugService['removeWatchExpressions'] = unsupported
  @Unsupported
  startDebugging: IDebugService['startDebugging'] = unsupported
  @Unsupported
  restartSession: IDebugService['restartSession'] = unsupported
  @Unsupported
  stopSession: IDebugService['stopSession'] = unsupported
  @Unsupported
  sourceIsNotAvailable: IDebugService['sourceIsNotAvailable'] = unsupported
  getModel: IDebugService['getModel'] = () => debugModel
  getViewModel: IDebugService['getViewModel'] = () => new FakeViewModel()
  @Unsupported
  runTo: IDebugService['runTo'] = unsupported
}
registerSingleton(IDebugService, DebugService, InstantiationType.Eager)
class RequestService implements IRequestService {
  _serviceBrand: undefined
  @Unsupported
  lookupAuthorization: IRequestService['lookupAuthorization'] = unsupported
  @Unsupported
  lookupKerberosAuthorization: IRequestService['lookupKerberosAuthorization'] = unsupported
  @Unsupported
  request: IRequestService['request'] = unsupported
  @Unsupported
  resolveProxy: IRequestService['resolveProxy'] = unsupported
  @Unsupported
  loadCertificates: IRequestService['loadCertificates'] = unsupported
  onDidCompleteRequest: IRequestService['onDidCompleteRequest'] = Event.None
}
registerSingleton(IRequestService, RequestService, InstantiationType.Eager)
class WorkspaceTrustRequestService implements IWorkspaceTrustRequestService {
  _serviceBrand: undefined
  onDidInitiateOpenFilesTrustRequest: IWorkspaceTrustRequestService['onDidInitiateOpenFilesTrustRequest'] =
    Event.None
  onDidInitiateWorkspaceTrustRequest: IWorkspaceTrustRequestService['onDidInitiateWorkspaceTrustRequest'] =
    Event.None
  onDidInitiateWorkspaceTrustRequestOnStartup: IWorkspaceTrustRequestService['onDidInitiateWorkspaceTrustRequestOnStartup'] =
    Event.None
  @Unsupported
  completeOpenFilesTrustRequest: IWorkspaceTrustRequestService['completeOpenFilesTrustRequest'] =
    unsupported
  requestOpenFilesTrust: IWorkspaceTrustRequestService['requestOpenFilesTrust'] = async () =>
    WorkspaceTrustUriResponse.Open
  @Unsupported
  cancelWorkspaceTrustRequest: IWorkspaceTrustRequestService['cancelWorkspaceTrustRequest'] =
    unsupported
  @Unsupported
  completeWorkspaceTrustRequest: IWorkspaceTrustRequestService['completeWorkspaceTrustRequest'] =
    unsupported
  requestWorkspaceTrust: IWorkspaceTrustRequestService['requestWorkspaceTrust'] = async () => true
  requestWorkspaceTrustOnStartup: IWorkspaceTrustRequestService['requestWorkspaceTrustOnStartup'] =
    () => null

  onDidInitiateResourcesTrustRequest: IWorkspaceTrustRequestService['onDidInitiateResourcesTrustRequest'] =
    Event.None
  @Unsupported
  completeResourcesTrustRequest: IWorkspaceTrustRequestService['completeResourcesTrustRequest'] =
    unsupported
  requestResourcesTrust: IWorkspaceTrustRequestService['requestResourcesTrust'] = async () =>
    undefined
}
registerSingleton(
  IWorkspaceTrustRequestService,
  WorkspaceTrustRequestService,
  InstantiationType.Eager
)
class ActivityService implements IActivityService {
  _serviceBrand: undefined
  onDidChangeActivity: IActivityService['onDidChangeActivity'] = Event.None
  @Unsupported
  getViewContainerActivities: IActivityService['getViewContainerActivities'] = unsupported
  @Unsupported
  getActivity: IActivityService['getActivity'] = unsupported
  showViewContainerActivity: IActivityService['showViewContainerActivity'] = () => Disposable.None
  showViewActivity: IActivityService['showViewActivity'] = () => Disposable.None
  showAccountsActivity: IActivityService['showAccountsActivity'] = () => Disposable.None
  showGlobalActivity: IActivityService['showGlobalActivity'] = () => Disposable.None
}
registerSingleton(IActivityService, ActivityService, InstantiationType.Eager)
class ExtensionHostDebugService implements IExtensionHostDebugService {
  _serviceBrand: undefined
  @Unsupported
  reload: IExtensionHostDebugService['reload'] = unsupported
  onReload: IExtensionHostDebugService['onReload'] = Event.None
  @Unsupported
  close: IExtensionHostDebugService['close'] = unsupported
  onClose: IExtensionHostDebugService['onClose'] = Event.None
  @Unsupported
  attachSession: IExtensionHostDebugService['attachSession'] = unsupported
  onAttachSession: IExtensionHostDebugService['onAttachSession'] = Event.None
  @Unsupported
  terminateSession: IExtensionHostDebugService['terminateSession'] = unsupported
  onTerminateSession: IExtensionHostDebugService['onTerminateSession'] = Event.None
  @Unsupported
  openExtensionDevelopmentHostWindow: IExtensionHostDebugService['openExtensionDevelopmentHostWindow'] =
    unsupported

  @Unsupported
  attachToCurrentWindowRenderer: IExtensionHostDebugService['attachToCurrentWindowRenderer'] =
    unsupported
}
registerSingleton(IExtensionHostDebugService, ExtensionHostDebugService, InstantiationType.Eager)
class ViewsService implements IViewsService {
  _serviceBrand: undefined
  getFocusedView: IViewsService['getFocusedView'] = () => null
  isViewContainerActive: IViewsService['isViewContainerActive'] = () => false
  @Unsupported
  getFocusedViewName: IViewsService['getFocusedViewName'] = unsupported
  onDidChangeFocusedView: IViewsService['onDidChangeFocusedView'] = Event.None
  onDidChangeViewContainerVisibility: IViewsService['onDidChangeViewContainerVisibility'] =
    Event.None
  isViewContainerVisible: IViewsService['isViewContainerVisible'] = () => false
  @Unsupported
  openViewContainer: IViewsService['openViewContainer'] = unsupported
  @Unsupported
  closeViewContainer: IViewsService['closeViewContainer'] = unsupported
  @Unsupported
  getVisibleViewContainer: IViewsService['getVisibleViewContainer'] = unsupported
  getActiveViewPaneContainerWithId: IViewsService['getActiveViewPaneContainerWithId'] = () => null
  onDidChangeViewVisibility: IViewsService['onDidChangeViewVisibility'] = Event.None
  isViewVisible: IViewsService['isViewVisible'] = () => false
  openView: IViewsService['openView'] = async () => null
  @Unsupported
  closeView: IViewsService['closeView'] = unsupported
  getActiveViewWithId: IViewsService['getActiveViewWithId'] = () => null
  getViewWithId: IViewsService['getViewWithId'] = () => null
  getViewProgressIndicator: IViewsService['getViewProgressIndicator'] = () => undefined
}
registerSingleton(IViewsService, ViewsService, InstantiationType.Eager)
class ViewDescriptorService implements IViewDescriptorService {
  _serviceBrand: undefined
  viewContainers: IViewDescriptorService['viewContainers'] = []
  onDidChangeViewContainers: IViewDescriptorService['onDidChangeViewContainers'] = Event.None
  getDefaultViewContainer: IViewDescriptorService['getDefaultViewContainer'] = () => undefined
  getViewContainerById: IViewDescriptorService['getViewContainerById'] = () => null
  @Unsupported
  isViewContainerRemovedPermanently: IViewDescriptorService['isViewContainerRemovedPermanently'] =
    unsupported
  getDefaultViewContainerLocation: IViewDescriptorService['getDefaultViewContainerLocation'] = () =>
    null
  getViewContainerLocation: IViewDescriptorService['getViewContainerLocation'] = () => null
  @Unsupported
  getViewContainersByLocation: IViewDescriptorService['getViewContainersByLocation'] = unsupported
  getViewContainerModel: IViewDescriptorService['getViewContainerModel'] = () =>
    ({
      onDidChangeAllViewDescriptors: Event.None,
      visibleViewDescriptors: []
    }) as Pick<
      IViewContainerModel,
      'onDidChangeAllViewDescriptors' | 'visibleViewDescriptors'
    > as IViewContainerModel
  onDidChangeContainerLocation: IViewDescriptorService['onDidChangeContainerLocation'] = Event.None
  @Unsupported
  moveViewContainerToLocation: IViewDescriptorService['moveViewContainerToLocation'] = unsupported
  @Unsupported
  getViewContainerBadgeEnablementState: IViewDescriptorService['getViewContainerBadgeEnablementState'] =
    unsupported
  @Unsupported
  setViewContainerBadgeEnablementState: IViewDescriptorService['setViewContainerBadgeEnablementState'] =
    unsupported
  getViewDescriptorById: IViewDescriptorService['getViewDescriptorById'] = () => null
  getViewContainerByViewId: IViewDescriptorService['getViewContainerByViewId'] = () => null
  getDefaultContainerById: IViewDescriptorService['getDefaultContainerById'] = () => null
  getViewLocationById: IViewDescriptorService['getViewLocationById'] = () => null
  onDidChangeContainer: IViewDescriptorService['onDidChangeContainer'] = Event.None
  @Unsupported
  moveViewsToContainer: IViewDescriptorService['moveViewsToContainer'] = unsupported
  onDidChangeLocation: IViewDescriptorService['onDidChangeLocation'] = Event.None
  moveViewToLocation: IViewDescriptorService['moveViewToLocation'] = () => null
  reset: IViewDescriptorService['reset'] = () => null
  canMoveViews: IViewDescriptorService['canMoveViews'] = () => false
}
registerSingleton(IViewDescriptorService, ViewDescriptorService, InstantiationType.Eager)
class HistoryService implements IHistoryService {
  _serviceBrand: undefined
  @Unsupported
  goForward: IHistoryService['goForward'] = unsupported
  @Unsupported
  goBack: IHistoryService['goBack'] = unsupported
  @Unsupported
  goPrevious: IHistoryService['goPrevious'] = unsupported
  @Unsupported
  goLast: IHistoryService['goLast'] = unsupported
  @Unsupported
  reopenLastClosedEditor: IHistoryService['reopenLastClosedEditor'] = unsupported
  getHistory: IHistoryService['getHistory'] = () => []
  @Unsupported
  removeFromHistory: IHistoryService['removeFromHistory'] = unsupported
  getLastActiveWorkspaceRoot: IHistoryService['getLastActiveWorkspaceRoot'] = () => undefined
  getLastActiveFile: IHistoryService['getLastActiveFile'] = () => undefined
  @Unsupported
  openNextRecentlyUsedEditor: IHistoryService['openNextRecentlyUsedEditor'] = unsupported
  @Unsupported
  openPreviouslyUsedEditor: IHistoryService['openPreviouslyUsedEditor'] = unsupported
  @Unsupported
  clear: IHistoryService['clear'] = unsupported
  @Unsupported
  clearRecentlyOpened: IHistoryService['clearRecentlyOpened'] = unsupported
}
registerSingleton(IHistoryService, HistoryService, InstantiationType.Eager)
class TaskService implements ITaskService {
  _serviceBrand: undefined
  onDidChangeTaskProviders: ITaskService['onDidChangeTaskProviders'] = Event.None
  getKnownTasks: ITaskService['getKnownTasks'] = async () => []
  onDidChangeTaskConfig: ITaskService['onDidChangeTaskConfig'] = Event.None
  onDidStateChange: ITaskService['onDidStateChange'] = Event.None
  supportsMultipleTaskExecutions: ITaskService['supportsMultipleTaskExecutions'] = false
  @Unsupported
  configureAction: ITaskService['configureAction'] = unsupported
  @Unsupported
  rerun: ITaskService['rerun'] = unsupported
  @Unsupported
  run: ITaskService['run'] = unsupported
  inTerminal: ITaskService['inTerminal'] = () => false
  getActiveTasks: ITaskService['getActiveTasks'] = async () => []
  @Unsupported
  getBusyTasks: ITaskService['getBusyTasks'] = unsupported
  @Unsupported
  terminate: ITaskService['terminate'] = unsupported
  @Unsupported
  tasks: ITaskService['tasks'] = unsupported
  @Unsupported
  taskTypes: ITaskService['taskTypes'] = unsupported
  @Unsupported
  getWorkspaceTasks: ITaskService['getWorkspaceTasks'] = unsupported
  @Unsupported
  getSavedTasks: ITaskService['getSavedTasks'] = unsupported
  @Unsupported
  removeRecentlyUsedTask: ITaskService['removeRecentlyUsedTask'] = unsupported
  @Unsupported
  getTask: ITaskService['getTask'] = unsupported
  @Unsupported
  tryResolveTask: ITaskService['tryResolveTask'] = unsupported
  @Unsupported
  createSorter: ITaskService['createSorter'] = unsupported
  @Unsupported
  getTaskDescription: ITaskService['getTaskDescription'] = unsupported
  @Unsupported
  customize: ITaskService['customize'] = unsupported
  @Unsupported
  openConfig: ITaskService['openConfig'] = unsupported
  registerTaskProvider: ITaskService['registerTaskProvider'] = () => Disposable.None
  registerTaskSystem: ITaskService['registerTaskSystem'] = () => {}
  onDidChangeTaskSystemInfo: ITaskService['onDidChangeTaskSystemInfo'] = Event.None
  hasTaskSystemInfo: ITaskService['hasTaskSystemInfo'] = false
  registerSupportedExecutions: ITaskService['registerSupportedExecutions'] = () => {}
  @Unsupported
  extensionCallbackTaskComplete: ITaskService['extensionCallbackTaskComplete'] = unsupported
  isReconnected: ITaskService['isReconnected'] = false
  onDidReconnectToTasks: ITaskService['onDidReconnectToTasks'] = Event.None

  getTerminalsForTasks: ITaskService['getTerminalsForTasks'] = () => undefined
  getTaskProblems: ITaskService['getTaskProblems'] = () => undefined
}
registerSingleton(ITaskService, TaskService, InstantiationType.Eager)
class ConfigurationResolverService implements IConfigurationResolverService {
  _serviceBrand: undefined
  resolvableVariables: IConfigurationResolverService['resolvableVariables'] = new Set<string>()
  @Unsupported
  resolveWithEnvironment: IConfigurationResolverService['resolveWithEnvironment'] = unsupported
  @Unsupported
  resolveAsync: IConfigurationResolverService['resolveAsync'] = unsupported
  @Unsupported
  resolveWithInteractionReplace: IConfigurationResolverService['resolveWithInteractionReplace'] =
    unsupported
  @Unsupported
  resolveWithInteraction: IConfigurationResolverService['resolveWithInteraction'] = unsupported
  @Unsupported
  contributeVariable: IConfigurationResolverService['contributeVariable'] = unsupported
}
registerSingleton(
  IConfigurationResolverService,
  ConfigurationResolverService,
  InstantiationType.Eager
)
class RemoteAgentService implements IRemoteAgentService {
  _serviceBrand: undefined
  @Unsupported
  endConnection: IRemoteAgentService['endConnection'] = unsupported
  getConnection: IRemoteAgentService['getConnection'] = () => null
  getEnvironment: IRemoteAgentService['getEnvironment'] = async () => null
  getRawEnvironment: IRemoteAgentService['getRawEnvironment'] = async () => null
  getExtensionHostExitInfo: IRemoteAgentService['getExtensionHostExitInfo'] = async () => null
  getRoundTripTime: IRemoteAgentService['getRoundTripTime'] = async () => undefined
  getDiagnosticInfo: IRemoteAgentService['getDiagnosticInfo'] = async () => undefined
  updateTelemetryLevel: IRemoteAgentService['updateTelemetryLevel'] = async () => undefined
  logTelemetry: IRemoteAgentService['logTelemetry'] = async () => undefined
  flushTelemetry: IRemoteAgentService['flushTelemetry'] = async () => undefined
}
registerSingleton(IRemoteAgentService, RemoteAgentService, InstantiationType.Eager)
registerSingleton(
  ICustomEndpointTelemetryService,
  NullEndpointTelemetryService,
  InstantiationType.Eager
)
class MonacoSearchService implements ISearchService {
  _serviceBrand: undefined
  constructor(
    @IModelService
    private modelService: IModelService
  ) {}
  schemeHasFileSearchProvider: ISearchService['schemeHasFileSearchProvider'] = () => false
  getAIName: ISearchService['getAIName'] = async () => undefined
  @Unsupported
  aiTextSearch: ISearchService['aiTextSearch'] = unsupported
  @Unsupported
  textSearchSplitSyncAsync: ISearchService['textSearchSplitSyncAsync'] = unsupported
  textSearch: ISearchService['textSearch'] = async (): Promise<ISearchComplete> => {
    return {
      results: [],
      messages: []
    }
  }
  fileSearch: ISearchService['fileSearch'] = async (): Promise<ISearchComplete> => {
    return {
      results: this.modelService.getModels().map((model) => ({
        resource: model.uri
      })),
      messages: []
    }
  }
  clearCache: ISearchService['clearCache'] = async (): Promise<void> => {}
  registerSearchResultProvider: ISearchService['registerSearchResultProvider'] = () =>
    Disposable.None
}
registerSingleton(ISearchService, MonacoSearchService, InstantiationType.Eager)
class EditSessionIdentityService implements IEditSessionIdentityService {
  _serviceBrand: undefined
  registerEditSessionIdentityProvider: IEditSessionIdentityService['registerEditSessionIdentityProvider'] =
    () => Disposable.None
  getEditSessionIdentifier: IEditSessionIdentityService['getEditSessionIdentifier'] = async () =>
    undefined
  provideEditSessionIdentityMatch: IEditSessionIdentityService['provideEditSessionIdentityMatch'] =
    async () => undefined
  addEditSessionIdentityCreateParticipant: IEditSessionIdentityService['addEditSessionIdentityCreateParticipant'] =
    () => Disposable.None
  onWillCreateEditSessionIdentity: IEditSessionIdentityService['onWillCreateEditSessionIdentity'] =
    async () => {}
}
registerSingleton(IEditSessionIdentityService, EditSessionIdentityService, InstantiationType.Eager)
class WorkspaceEditingService implements IWorkspaceEditingService {
  onWillRemoveFolders: IWorkspaceEditingService['onWillRemoveFolders'] = Event.None
  @Unsupported
  setFolderLocation: IWorkspaceEditingService['setFolderLocation'] = unsupported
  _serviceBrand: undefined
  @Unsupported
  addFolders: IWorkspaceEditingService['addFolders'] = unsupported
  @Unsupported
  removeFolders: IWorkspaceEditingService['removeFolders'] = unsupported
  @Unsupported
  updateFolders: IWorkspaceEditingService['updateFolders'] = unsupported
  @Unsupported
  enterWorkspace: IWorkspaceEditingService['enterWorkspace'] = unsupported
  @Unsupported
  createAndEnterWorkspace: IWorkspaceEditingService['createAndEnterWorkspace'] = unsupported
  @Unsupported
  saveAndEnterWorkspace: IWorkspaceEditingService['saveAndEnterWorkspace'] = unsupported
  @Unsupported
  copyWorkspaceSettings: IWorkspaceEditingService['copyWorkspaceSettings'] = unsupported
  @Unsupported
  pickNewWorkspacePath: IWorkspaceEditingService['pickNewWorkspacePath'] = unsupported
  onDidEnterWorkspace: IWorkspaceEditingService['onDidEnterWorkspace'] = Event.None
}
registerSingleton(IWorkspaceEditingService, WorkspaceEditingService, InstantiationType.Eager)
class TimerService implements ITimerService {
  _serviceBrand: undefined
  @Unsupported
  getStartTime: ITimerService['getStartTime'] = unsupported
  @Unsupported
  whenReady: ITimerService['whenReady'] = unsupported
  @Unsupported
  get perfBaseline(): ITimerService['perfBaseline'] {
    return unsupported()
  }
  @Unsupported
  get startupMetrics(): ITimerService['startupMetrics'] {
    return unsupported()
  }
  setPerformanceMarks: ITimerService['setPerformanceMarks'] = () => {}
  @Unsupported
  getPerformanceMarks: ITimerService['getPerformanceMarks'] = unsupported
  @Unsupported
  getDuration: ITimerService['getDuration'] = unsupported
}
registerSingleton(ITimerService, TimerService, InstantiationType.Eager)
class ExtensionsWorkbenchService implements IExtensionsWorkbenchService {
  _serviceBrand: undefined
  @Unsupported
  downloadVSIX: IExtensionsWorkbenchService['downloadVSIX'] = unsupported
  @Unsupported
  updateAutoUpdateForAllExtensions: IExtensionsWorkbenchService['updateAutoUpdateForAllExtensions'] =
    unsupported
  @Unsupported
  openSearch: IExtensionsWorkbenchService['openSearch'] = unsupported
  getExtensionRuntimeStatus: IExtensionsWorkbenchService['getExtensionRuntimeStatus'] = () =>
    undefined
  onDidChangeExtensionsNotification: IExtensionsWorkbenchService['onDidChangeExtensionsNotification'] =
    Event.None
  getExtensionsNotification: IExtensionsWorkbenchService['getExtensionsNotification'] = () =>
    undefined
  shouldRequireConsentToUpdate: IExtensionsWorkbenchService['shouldRequireConsentToUpdate'] =
    async () => undefined
  @Unsupported
  getResourceExtensions: IExtensionsWorkbenchService['getResourceExtensions'] = unsupported
  @Unsupported
  updateRunningExtensions: IExtensionsWorkbenchService['updateRunningExtensions'] = unsupported
  @Unsupported
  togglePreRelease: IExtensionsWorkbenchService['togglePreRelease'] = unsupported
  @Unsupported
  isAutoUpdateEnabledFor: IExtensionsWorkbenchService['isAutoUpdateEnabledFor'] = unsupported
  @Unsupported
  updateAutoUpdateEnablementFor: IExtensionsWorkbenchService['updateAutoUpdateEnablementFor'] =
    unsupported
  @Unsupported
  getAutoUpdateValue: IExtensionsWorkbenchService['getAutoUpdateValue'] = unsupported
  isAutoUpdateDelayed: IExtensionsWorkbenchService['isAutoUpdateDelayed'] = () => false
  getAutoUpdateDelayRemaining: IExtensionsWorkbenchService['getAutoUpdateDelayRemaining'] = () => 0
  getAutoUpdateDelay: IExtensionsWorkbenchService['getAutoUpdateDelay'] = () => 0
  @Unsupported
  updateAll: IExtensionsWorkbenchService['updateAll'] = unsupported
  @Unsupported
  toggleApplyExtensionToAllProfiles: IExtensionsWorkbenchService['toggleApplyExtensionToAllProfiles'] =
    unsupported
  whenInitialized: IExtensionsWorkbenchService['whenInitialized'] = Promise.resolve()
  onChange: IExtensionsWorkbenchService['onChange'] = Event.None
  onReset: IExtensionsWorkbenchService['onReset'] = Event.None
  local: IExtensionsWorkbenchService['local'] = []
  installed: IExtensionsWorkbenchService['installed'] = []
  outdated: IExtensionsWorkbenchService['outdated'] = []
  @Unsupported
  queryLocal: IExtensionsWorkbenchService['queryLocal'] = unsupported
  @Unsupported
  queryGallery: IExtensionsWorkbenchService['queryGallery'] = unsupported
  @Unsupported
  getExtensions: IExtensionsWorkbenchService['getExtensions'] = unsupported
  @Unsupported
  canInstall: IExtensionsWorkbenchService['canInstall'] = unsupported
  @Unsupported
  install: IExtensionsWorkbenchService['install'] = unsupported
  @Unsupported
  installInServer: IExtensionsWorkbenchService['installInServer'] = unsupported
  @Unsupported
  uninstall: IExtensionsWorkbenchService['uninstall'] = unsupported
  @Unsupported
  canSetLanguage: IExtensionsWorkbenchService['canSetLanguage'] = unsupported
  @Unsupported
  setLanguage: IExtensionsWorkbenchService['setLanguage'] = unsupported
  @Unsupported
  setEnablement: IExtensionsWorkbenchService['setEnablement'] = unsupported
  @Unsupported
  open: IExtensionsWorkbenchService['open'] = unsupported
  @Unsupported
  checkForUpdates: IExtensionsWorkbenchService['checkForUpdates'] = unsupported
  @Unsupported
  isExtensionIgnoredToSync: IExtensionsWorkbenchService['isExtensionIgnoredToSync'] = unsupported
  @Unsupported
  toggleExtensionIgnoredToSync: IExtensionsWorkbenchService['toggleExtensionIgnoredToSync'] =
    unsupported
}
registerSingleton(IExtensionsWorkbenchService, ExtensionsWorkbenchService, InstantiationType.Eager)
class ExtensionManagementServerService implements IExtensionManagementServerService {
  _serviceBrand: IExtensionManagementServerService['_serviceBrand'] = undefined
  localExtensionManagementServer: IExtensionManagementServerService['localExtensionManagementServer'] =
    null
  remoteExtensionManagementServer: IExtensionManagementServerService['remoteExtensionManagementServer'] =
    null
  webExtensionManagementServer: IExtensionManagementServerService['webExtensionManagementServer'] =
    null
  @Unsupported
  getExtensionManagementServer: IExtensionManagementServerService['getExtensionManagementServer'] =
    unsupported
  @Unsupported
  getExtensionInstallLocation: IExtensionManagementServerService['getExtensionInstallLocation'] =
    unsupported
}
registerSingleton(
  IExtensionManagementServerService,
  ExtensionManagementServerService,
  InstantiationType.Eager
)
class ExtensionRecommendationsService implements IExtensionRecommendationsService {
  _serviceBrand: undefined
  onDidChangeRecommendations: IExtensionRecommendationsService['onDidChangeRecommendations'] =
    Event.None
  getAllRecommendationsWithReason: IExtensionRecommendationsService['getAllRecommendationsWithReason'] =
    () => ({})
  getImportantRecommendations: IExtensionRecommendationsService['getImportantRecommendations'] =
    async () => []
  getOtherRecommendations: IExtensionRecommendationsService['getOtherRecommendations'] =
    async () => []
  getFileBasedRecommendations: IExtensionRecommendationsService['getFileBasedRecommendations'] =
    () => []
  getExeBasedRecommendations: IExtensionRecommendationsService['getExeBasedRecommendations'] =
    async () => ({ important: [], others: [] })
  getConfigBasedRecommendations: IExtensionRecommendationsService['getConfigBasedRecommendations'] =
    async () => ({ important: [], others: [] })
  getWorkspaceRecommendations: IExtensionRecommendationsService['getWorkspaceRecommendations'] =
    async () => []
  getKeymapRecommendations: IExtensionRecommendationsService['getKeymapRecommendations'] = () => []
  getLanguageRecommendations: IExtensionRecommendationsService['getLanguageRecommendations'] =
    () => []
  getRemoteRecommendations: IExtensionRecommendationsService['getRemoteRecommendations'] = () => []
}
registerSingleton(
  IExtensionRecommendationsService,
  ExtensionRecommendationsService,
  InstantiationType.Eager
)
class UserDataAutoSyncService implements IUserDataAutoSyncService {
  _serviceBrand: undefined
  readonly onError: IUserDataAutoSyncService['onError'] = Event.None
  @Unsupported
  turnOn: IUserDataAutoSyncService['turnOn'] = unsupported
  @Unsupported
  turnOff: IUserDataAutoSyncService['turnOff'] = unsupported
  @Unsupported
  triggerSync: IUserDataAutoSyncService['triggerSync'] = unsupported
}
registerSingleton(IUserDataAutoSyncService, UserDataAutoSyncService, InstantiationType.Eager)
class IgnoredExtensionsManagementService implements IIgnoredExtensionsManagementService {
  _serviceBrand: undefined
  getIgnoredExtensions: IIgnoredExtensionsManagementService['getIgnoredExtensions'] = () => []
  hasToNeverSyncExtension: IIgnoredExtensionsManagementService['hasToNeverSyncExtension'] = () =>
    false
  hasToAlwaysSyncExtension: IIgnoredExtensionsManagementService['hasToAlwaysSyncExtension'] = () =>
    false
  @Unsupported
  updateIgnoredExtensions: IIgnoredExtensionsManagementService['updateIgnoredExtensions'] =
    unsupported
  @Unsupported
  updateSynchronizedExtensions: IIgnoredExtensionsManagementService['updateSynchronizedExtensions'] =
    unsupported
}
registerSingleton(
  IIgnoredExtensionsManagementService,
  IgnoredExtensionsManagementService,
  InstantiationType.Eager
)
class ExtensionRecommendationNotificationService implements IExtensionRecommendationNotificationService {
  _serviceBrand: undefined
  readonly ignoredRecommendations: IExtensionRecommendationNotificationService['ignoredRecommendations'] =
    []
  hasToIgnoreRecommendationNotifications: IExtensionRecommendationNotificationService['hasToIgnoreRecommendationNotifications'] =
    () => false
  @Unsupported
  promptImportantExtensionsInstallNotification: IExtensionRecommendationNotificationService['promptImportantExtensionsInstallNotification'] =
    unsupported
  @Unsupported
  promptWorkspaceRecommendations: IExtensionRecommendationNotificationService['promptWorkspaceRecommendations'] =
    unsupported
}
registerSingleton(
  IExtensionRecommendationNotificationService,
  ExtensionRecommendationNotificationService,
  InstantiationType.Eager
)
class WebExtensionsScannerService implements IWebExtensionsScannerService {
  _serviceBrand: undefined
  scanSystemExtensions: IWebExtensionsScannerService['scanSystemExtensions'] = async () => []
  scanUserExtensions: IWebExtensionsScannerService['scanUserExtensions'] = async () => []
  scanExtensionsUnderDevelopment: IWebExtensionsScannerService['scanExtensionsUnderDevelopment'] =
    async () => []
  scanExistingExtension: IWebExtensionsScannerService['scanExistingExtension'] = async () => null
  @Unsupported
  addExtension: IWebExtensionsScannerService['addExtension'] = unsupported
  @Unsupported
  addExtensionFromGallery: IWebExtensionsScannerService['addExtensionFromGallery'] = unsupported
  removeExtension: IWebExtensionsScannerService['removeExtension'] = async () => {}
  copyExtensions: IWebExtensionsScannerService['copyExtensions'] = async () => {}
  @Unsupported
  updateMetadata: IWebExtensionsScannerService['updateMetadata'] = unsupported
  scanExtensionManifest: IWebExtensionsScannerService['scanExtensionManifest'] = async () => null
}
registerSingleton(
  IWebExtensionsScannerService,
  WebExtensionsScannerService,
  InstantiationType.Eager
)
class ExtensionsScannerService implements IExtensionsScannerService {
  _serviceBrand: undefined
  @Unsupported
  get systemExtensionsLocation(): IExtensionsScannerService['systemExtensionsLocation'] {
    return unsupported()
  }
  @Unsupported
  get userExtensionsLocation(): IExtensionsScannerService['userExtensionsLocation'] {
    return unsupported()
  }
  onDidChangeCache: IExtensionsScannerService['onDidChangeCache'] = Event.None
  scanAllExtensions: IExtensionsScannerService['scanAllExtensions'] = async () => []
  scanSystemExtensions: IExtensionsScannerService['scanSystemExtensions'] = async () => []
  scanUserExtensions: IExtensionsScannerService['scanUserExtensions'] = async () => []
  @Unsupported
  scanExtensionsUnderDevelopment: IExtensionsScannerService['scanExtensionsUnderDevelopment'] =
    unsupported
  @Unsupported
  scanExistingExtension: IExtensionsScannerService['scanExistingExtension'] = unsupported
  @Unsupported
  scanOneOrMultipleExtensions: IExtensionsScannerService['scanOneOrMultipleExtensions'] =
    unsupported
  @Unsupported
  scanMultipleExtensions: IExtensionsScannerService['scanMultipleExtensions'] = unsupported
  @Unsupported
  scanAllUserExtensions: IExtensionsScannerService['scanAllUserExtensions'] = unsupported
  @Unsupported
  initializeDefaultProfileExtensions: IExtensionsScannerService['initializeDefaultProfileExtensions'] =
    unsupported
  @Unsupported
  updateManifestMetadata: IExtensionsScannerService['updateManifestMetadata'] = unsupported
}
registerSingleton(IExtensionsScannerService, ExtensionsScannerService, InstantiationType.Eager)
class ExtensionsProfileScannerService implements IExtensionsProfileScannerService {
  _serviceBrand: undefined
  onAddExtensions: IExtensionsProfileScannerService['onAddExtensions'] = Event.None
  onDidAddExtensions: IExtensionsProfileScannerService['onDidAddExtensions'] = Event.None
  onRemoveExtensions: IExtensionsProfileScannerService['onRemoveExtensions'] = Event.None
  onDidRemoveExtensions: IExtensionsProfileScannerService['onDidRemoveExtensions'] = Event.None
  @Unsupported
  scanProfileExtensions: IExtensionsProfileScannerService['scanProfileExtensions'] = unsupported
  @Unsupported
  addExtensionsToProfile: IExtensionsProfileScannerService['addExtensionsToProfile'] = unsupported
  @Unsupported
  updateMetadata: IExtensionsProfileScannerService['updateMetadata'] = unsupported
  @Unsupported
  removeExtensionsFromProfile: IExtensionsProfileScannerService['removeExtensionsFromProfile'] =
    unsupported
}
registerSingleton(
  IExtensionsProfileScannerService,
  ExtensionsProfileScannerService,
  InstantiationType.Eager
)
class ExtensionIgnoredRecommendationsService implements IExtensionIgnoredRecommendationsService {
  _serviceBrand: undefined
  onDidChangeIgnoredRecommendations: IExtensionIgnoredRecommendationsService['onDidChangeIgnoredRecommendations'] =
    Event.None
  ignoredRecommendations: IExtensionIgnoredRecommendationsService['ignoredRecommendations'] = []
  onDidChangeGlobalIgnoredRecommendation: IExtensionIgnoredRecommendationsService['onDidChangeGlobalIgnoredRecommendation'] =
    Event.None
  globalIgnoredRecommendations: IExtensionIgnoredRecommendationsService['globalIgnoredRecommendations'] =
    []
  @Unsupported
  toggleGlobalIgnoredRecommendation: IExtensionIgnoredRecommendationsService['toggleGlobalIgnoredRecommendation'] =
    unsupported
}
registerSingleton(
  IExtensionIgnoredRecommendationsService,
  ExtensionIgnoredRecommendationsService,
  InstantiationType.Eager
)
class WorkspaceExtensionsConfigService implements IWorkspaceExtensionsConfigService {
  _serviceBrand: undefined
  onDidChangeExtensionsConfigs: IWorkspaceExtensionsConfigService['onDidChangeExtensionsConfigs'] =
    Event.None
  @Unsupported
  getExtensionsConfigs: IWorkspaceExtensionsConfigService['getExtensionsConfigs'] = unsupported
  @Unsupported
  getRecommendations: IWorkspaceExtensionsConfigService['getRecommendations'] = unsupported
  @Unsupported
  getUnwantedRecommendations: IWorkspaceExtensionsConfigService['getUnwantedRecommendations'] =
    unsupported
  @Unsupported
  toggleRecommendation: IWorkspaceExtensionsConfigService['toggleRecommendation'] = unsupported
  @Unsupported
  toggleUnwantedRecommendation: IWorkspaceExtensionsConfigService['toggleUnwantedRecommendation'] =
    unsupported
}
registerSingleton(
  IWorkspaceExtensionsConfigService,
  WorkspaceExtensionsConfigService,
  InstantiationType.Eager
)
class WorkbenchExtensionEnablementService implements IWorkbenchExtensionEnablementService {
  _serviceBrand: undefined
  getEnablementStates: IWorkbenchExtensionEnablementService['getEnablementStates'] = (
    extensions: IExtension[]
  ) => extensions.map(() => EnablementState.EnabledGlobally)
  onEnablementChanged: IWorkbenchExtensionEnablementService['onEnablementChanged'] = Event.None
  getEnablementState: IWorkbenchExtensionEnablementService['getEnablementState'] = () =>
    EnablementState.EnabledGlobally
  getDependenciesEnablementStates: IWorkbenchExtensionEnablementService['getDependenciesEnablementStates'] =
    () => []
  canChangeEnablement: IWorkbenchExtensionEnablementService['canChangeEnablement'] = () => false
  canChangeWorkspaceEnablement: IWorkbenchExtensionEnablementService['canChangeWorkspaceEnablement'] =
    () => false
  isEnabled: IWorkbenchExtensionEnablementService['isEnabled'] = () => true
  isEnabledEnablementState: IWorkbenchExtensionEnablementService['isEnabledEnablementState'] = () =>
    true
  isDisabledGlobally: IWorkbenchExtensionEnablementService['isDisabledGlobally'] = () => false
  @Unsupported
  setEnablement: IWorkbenchExtensionEnablementService['setEnablement'] = unsupported
  @Unsupported
  updateExtensionsEnablementsWhenWorkspaceTrustChanges: IWorkbenchExtensionEnablementService['updateExtensionsEnablementsWhenWorkspaceTrustChanges'] =
    unsupported
}
registerSingleton(
  IWorkbenchExtensionEnablementService,
  WorkbenchExtensionEnablementService,
  InstantiationType.Eager
)
class TunnelService implements ITunnelService {
  _serviceBrand: undefined
  canChangeProtocol: ITunnelService['canChangeProtocol'] = false
  tunnels: ITunnelService['tunnels'] = Promise.resolve([])
  canChangePrivacy: ITunnelService['canChangePrivacy'] = false
  privacyOptions: ITunnelService['privacyOptions'] = []
  onTunnelOpened: ITunnelService['onTunnelOpened'] = Event.None
  onTunnelClosed: ITunnelService['onTunnelClosed'] = Event.None
  canElevate: ITunnelService['canElevate'] = false
  hasTunnelProvider: ITunnelService['hasTunnelProvider'] = false
  onAddedTunnelProvider: ITunnelService['onAddedTunnelProvider'] = Event.None
  canTunnel: ITunnelService['canTunnel'] = () => false
  @Unsupported
  openTunnel: ITunnelService['openTunnel'] = unsupported
  getExistingTunnel: ITunnelService['getExistingTunnel'] = async () => undefined
  @Unsupported
  setEnvironmentTunnel: ITunnelService['setEnvironmentTunnel'] = unsupported
  @Unsupported
  closeTunnel: ITunnelService['closeTunnel'] = unsupported
  @Unsupported
  setTunnelProvider: ITunnelService['setTunnelProvider'] = unsupported
  @Unsupported
  setTunnelFeatures: ITunnelService['setTunnelFeatures'] = unsupported
  isPortPrivileged: ITunnelService['isPortPrivileged'] = () => false
}
registerSingleton(ITunnelService, TunnelService, InstantiationType.Eager)
class FilesConfigurationService implements IFilesConfigurationService {
  _serviceBrand: undefined
  onDidChangeAutoSaveConfiguration: IFilesConfigurationService['onDidChangeAutoSaveConfiguration'] =
    Event.None
  onDidChangeAutoSaveDisabled: IFilesConfigurationService['onDidChangeAutoSaveDisabled'] =
    Event.None
  hasShortAutoSaveDelay: IFilesConfigurationService['hasShortAutoSaveDelay'] = () => false
  @Unsupported
  disableAutoSave: IFilesConfigurationService['disableAutoSave'] = unsupported
  @Unsupported
  enableAutoSaveAfterShortDelay: IFilesConfigurationService['enableAutoSaveAfterShortDelay'] =
    unsupported
  onDidChangeReadonly: IFilesConfigurationService['onDidChangeReadonly'] = Event.None
  onDidChangeFilesAssociation: IFilesConfigurationService['onDidChangeFilesAssociation'] =
    Event.None
  @Unsupported
  getAutoSaveConfiguration: IFilesConfigurationService['getAutoSaveConfiguration'] = unsupported
  @Unsupported
  getAutoSaveMode: IFilesConfigurationService['getAutoSaveMode'] = unsupported
  @Unsupported
  toggleAutoSave: IFilesConfigurationService['toggleAutoSave'] = unsupported
  @Unsupported
  isReadonly: IFilesConfigurationService['isReadonly'] = unsupported
  @Unsupported
  updateReadonly: IFilesConfigurationService['updateReadonly'] = unsupported
  isHotExitEnabled: IFilesConfigurationService['isHotExitEnabled'] = true
  hotExitConfiguration: IFilesConfigurationService['hotExitConfiguration'] = undefined
  @Unsupported
  preventSaveConflicts: IFilesConfigurationService['preventSaveConflicts'] = unsupported
}
registerSingleton(IFilesConfigurationService, FilesConfigurationService, InstantiationType.Eager)
class UntitledTextEditorService implements IUntitledTextEditorService {
  _serviceBrand: undefined
  onDidSave: IUntitledTextEditorService['onDidSave'] = Event.None
  onDidCreate: IUntitledTextEditorService['onDidCreate'] = Event.None
  canDispose: IUntitledTextEditorService['canDispose'] = (): true | Promise<true> => true
  isUntitledWithAssociatedResource: IUntitledTextEditorService['isUntitledWithAssociatedResource'] =
    () => false
  onDidChangeDirty: IUntitledTextEditorService['onDidChangeDirty'] = Event.None
  onDidChangeEncoding: IUntitledTextEditorService['onDidChangeEncoding'] = Event.None
  onDidChangeLabel: IUntitledTextEditorService['onDidChangeLabel'] = Event.None
  onWillDispose: IUntitledTextEditorService['onWillDispose'] = Event.None
  @Unsupported
  create: IUntitledTextEditorService['create'] = unsupported
  get: IUntitledTextEditorService['get'] = () => undefined
  getValue: IUntitledTextEditorService['getValue'] = () => undefined
  @Unsupported
  resolve: IUntitledTextEditorService['resolve'] = unsupported
}
registerSingleton(IUntitledTextEditorService, UntitledTextEditorService, InstantiationType.Eager)
class WorkingCopyBackupService implements IWorkingCopyBackupService {
  _serviceBrand: undefined
  hasBackupSync: IWorkingCopyBackupService['hasBackupSync'] = (): boolean => {
    return false
  }
  getBackups: IWorkingCopyBackupService['getBackups'] = async (): Promise<
    readonly IWorkingCopyIdentifier[]
  > => {
    return []
  }
  resolve: IWorkingCopyBackupService['resolve'] = async <
    T extends IWorkingCopyBackupMeta
  >(): Promise<IResolvedWorkingCopyBackup<T> | undefined> => {
    return undefined
  }
  backup: IWorkingCopyBackupService['backup'] = async (): Promise<void> => {}
  discardBackup: IWorkingCopyBackupService['discardBackup'] = async (): Promise<void> => {}
  discardBackups: IWorkingCopyBackupService['discardBackups'] = async (): Promise<void> => {}
}
registerSingleton(IWorkingCopyBackupService, WorkingCopyBackupService, InstantiationType.Eager)
class WorkingCopyService implements IWorkingCopyService {
  _serviceBrand: undefined
  onDidRegister: IWorkingCopyService['onDidRegister'] = Event.None
  onDidUnregister: IWorkingCopyService['onDidUnregister'] = Event.None
  onDidChangeDirty: IWorkingCopyService['onDidChangeDirty'] = Event.None
  onDidChangeContent: IWorkingCopyService['onDidChangeContent'] = Event.None
  onDidSave: IWorkingCopyService['onDidSave'] = Event.None
  dirtyCount: IWorkingCopyService['dirtyCount'] = 0
  dirtyWorkingCopies: IWorkingCopyService['dirtyWorkingCopies'] = []
  modifiedCount: IWorkingCopyService['modifiedCount'] = 0
  modifiedWorkingCopies: IWorkingCopyService['modifiedWorkingCopies'] = []
  hasDirty: IWorkingCopyService['hasDirty'] = false
  isDirty: IWorkingCopyService['isDirty'] = () => false
  workingCopies: IWorkingCopyService['workingCopies'] = []
  registerWorkingCopy: IWorkingCopyService['registerWorkingCopy'] = (): IDisposable => {
    // ignore
    return Disposable.None
  }
  has: IWorkingCopyService['has'] = () => false
  get: IWorkingCopyService['get'] = () => undefined
  getAll: IWorkingCopyService['getAll'] = () => undefined
}
registerSingleton(IWorkingCopyService, WorkingCopyService, InstantiationType.Eager)
class DecorationsService implements IDecorationsService {
  _serviceBrand: undefined
  onDidChangeDecorations: IDecorationsService['onDidChangeDecorations'] = Event.None
  registerDecorationsProvider: IDecorationsService['registerDecorationsProvider'] = () =>
    Disposable.None
  getDecoration: IDecorationsService['getDecoration'] = () => undefined
}
registerSingleton(IDecorationsService, DecorationsService, InstantiationType.Eager)
class ElevatedFileService implements IElevatedFileService {
  _serviceBrand: undefined
  isSupported: IElevatedFileService['isSupported'] = () => false
  @Unsupported
  writeFileElevated: IElevatedFileService['writeFileElevated'] = unsupported
}
registerSingleton(IElevatedFileService, ElevatedFileService, InstantiationType.Eager)
class FileDialogService implements IFileDialogService {
  @Unsupported
  preferredHome: IFileDialogService['preferredHome'] = unsupported
  _serviceBrand: undefined
  @Unsupported
  defaultFilePath: IFileDialogService['defaultFilePath'] = unsupported
  @Unsupported
  defaultFolderPath: IFileDialogService['defaultFolderPath'] = unsupported
  @Unsupported
  defaultWorkspacePath: IFileDialogService['defaultWorkspacePath'] = unsupported
  @Unsupported
  pickFileFolderAndOpen: IFileDialogService['pickFileFolderAndOpen'] = unsupported
  @Unsupported
  pickFileAndOpen: IFileDialogService['pickFileAndOpen'] = unsupported
  @Unsupported
  pickFolderAndOpen: IFileDialogService['pickFolderAndOpen'] = unsupported
  @Unsupported
  pickWorkspaceAndOpen: IFileDialogService['pickWorkspaceAndOpen'] = unsupported
  @Unsupported
  pickFileToSave: IFileDialogService['pickFileToSave'] = unsupported
  @Unsupported
  showSaveDialog: IFileDialogService['showSaveDialog'] = unsupported
  @Unsupported
  showSaveConfirm: IFileDialogService['showSaveConfirm'] = unsupported
  @Unsupported
  showOpenDialog: IFileDialogService['showOpenDialog'] = unsupported
}
registerSingleton(IFileDialogService, FileDialogService, InstantiationType.Eager)
class JSONEditingService implements IJSONEditingService {
  _serviceBrand: undefined
  @Unsupported
  write: IJSONEditingService['write'] = unsupported
}
registerSingleton(IJSONEditingService, JSONEditingService, InstantiationType.Delayed)
class WorkspacesService implements IWorkspacesService {
  _serviceBrand: undefined
  @Unsupported
  enterWorkspace: IWorkspacesService['enterWorkspace'] = unsupported
  @Unsupported
  createUntitledWorkspace: IWorkspacesService['createUntitledWorkspace'] = unsupported
  @Unsupported
  deleteUntitledWorkspace: IWorkspacesService['deleteUntitledWorkspace'] = unsupported
  @Unsupported
  getWorkspaceIdentifier: IWorkspacesService['getWorkspaceIdentifier'] = unsupported
  onDidChangeRecentlyOpened: IWorkspacesService['onDidChangeRecentlyOpened'] = Event.None
  @Unsupported
  addRecentlyOpened: IWorkspacesService['addRecentlyOpened'] = unsupported
  @Unsupported
  removeRecentlyOpened: IWorkspacesService['removeRecentlyOpened'] = unsupported
  @Unsupported
  clearRecentlyOpened: IWorkspacesService['clearRecentlyOpened'] = unsupported
  @Unsupported
  getRecentlyOpened: IWorkspacesService['getRecentlyOpened'] = unsupported
  @Unsupported
  getDirtyWorkspaces: IWorkspacesService['getDirtyWorkspaces'] = unsupported
}
registerSingleton(IWorkspacesService, WorkspacesService, InstantiationType.Delayed)
class TextEditorService implements ITextEditorService {
  _serviceBrand: undefined
  @Unsupported
  createTextEditor: ITextEditorService['createTextEditor'] = unsupported
  @Unsupported
  resolveTextEditor: ITextEditorService['resolveTextEditor'] = unsupported
}
registerSingleton(ITextEditorService, TextEditorService, InstantiationType.Eager)
class EditorResolverService implements IEditorResolverService {
  onWillSetDefaultEditor: IEditorResolverService['onWillSetDefaultEditor'] = Event.None
  @Unsupported
  getAllUserAssociations: IEditorResolverService['getAllUserAssociations'] = unsupported
  _serviceBrand: undefined
  @Unsupported
  getAssociationsForResource: IEditorResolverService['getAssociationsForResource'] = unsupported
  @Unsupported
  removeDiffEditorAssociation: IEditorResolverService['removeDiffEditorAssociation'] = unsupported
  @Unsupported
  getEditorMatches: IEditorResolverService['getEditorMatches'] = unsupported
  @Unsupported
  setDefaultEditor: IEditorResolverService['setDefaultEditor'] = unsupported
  onDidChangeEditorRegistrations: IEditorResolverService['onDidChangeEditorRegistrations'] =
    Event.None
  @Unsupported
  bufferChangeEvents: IEditorResolverService['bufferChangeEvents'] = unsupported
  registerEditor: IEditorResolverService['registerEditor'] = () => {
    // do nothing
    return {
      dispose: () => {}
    }
  }
  @Unsupported
  resolveEditor: IEditorResolverService['resolveEditor'] = unsupported
  getEditors: IEditorResolverService['getEditors'] = () => []
  getBinaryDiffFallbackEditor: IEditorResolverService['getBinaryDiffFallbackEditor'] = () =>
    undefined
}
registerSingleton(IEditorResolverService, EditorResolverService, InstantiationType.Eager)
class OutputService implements IOutputService {
  _serviceBrand: undefined
  @Unsupported
  get filters(): IOutputService['filters'] {
    return unsupported()
  }
  canSetLogLevel: IOutputService['canSetLogLevel'] = () => false
  getLogLevel: IOutputService['getLogLevel'] = () => undefined
  setLogLevel: IOutputService['setLogLevel'] = () => {}
  getChannel: IOutputService['getChannel'] = (): IOutputChannel | undefined => {
    return undefined
  }
  @Unsupported
  registerCompoundLogChannel: IOutputService['registerCompoundLogChannel'] = unsupported
  @Unsupported
  saveOutputAs: IOutputService['saveOutputAs'] = unsupported
  getChannelDescriptor: IOutputService['getChannelDescriptor'] = ():
    IOutputChannelDescriptor | undefined => {
    return undefined
  }
  getChannelDescriptors: IOutputService['getChannelDescriptors'] =
    (): IOutputChannelDescriptor[] => {
      return []
    }
  getActiveChannel: IOutputService['getActiveChannel'] = (): IOutputChannel | undefined => {
    return undefined
  }
  showChannel: IOutputService['showChannel'] = async (): Promise<void> => {
    // ignore
  }
  onActiveOutputChannel: IOutputService['onActiveOutputChannel'] = Event.None
}
registerSingleton(IOutputService, OutputService, InstantiationType.Delayed)
class ExtensionResourceLoaderService implements IExtensionResourceLoaderService {
  _serviceBrand: undefined
  @Unsupported
  readExtensionResource: IExtensionResourceLoaderService['readExtensionResource'] = unsupported
  supportsExtensionGalleryResources: IExtensionResourceLoaderService['supportsExtensionGalleryResources'] =
    async () => false
  isExtensionGalleryResource: IExtensionResourceLoaderService['isExtensionGalleryResource'] =
    async () => false
  @Unsupported
  getExtensionGalleryResourceURL: IExtensionResourceLoaderService['getExtensionGalleryResourceURL'] =
    unsupported
}
registerSingleton(
  IExtensionResourceLoaderService,
  ExtensionResourceLoaderService,
  InstantiationType.Eager
)
class BuiltinExtensionsScannerService implements IBuiltinExtensionsScannerService {
  _serviceBrand: undefined
  scanBuiltinExtensions: IBuiltinExtensionsScannerService['scanBuiltinExtensions'] = () => {
    return Promise.resolve([])
  }
}
registerSingleton(
  IBuiltinExtensionsScannerService,
  BuiltinExtensionsScannerService,
  InstantiationType.Eager
)
class ExplorerService implements IExplorerService {
  _serviceBrand: undefined
  roots: IExplorerService['roots'] = []
  @Unsupported
  get sortOrderConfiguration(): IExplorerService['sortOrderConfiguration'] {
    return unsupported()
  }
  @Unsupported
  getContext: IExplorerService['getContext'] = unsupported
  @Unsupported
  hasViewFocus: IExplorerService['hasViewFocus'] = unsupported
  @Unsupported
  setEditable: IExplorerService['setEditable'] = unsupported
  @Unsupported
  getEditable: IExplorerService['getEditable'] = unsupported
  @Unsupported
  getEditableData: IExplorerService['getEditableData'] = unsupported
  @Unsupported
  isEditable: IExplorerService['isEditable'] = unsupported
  @Unsupported
  findClosest: IExplorerService['findClosest'] = unsupported
  @Unsupported
  findClosestRoot: IExplorerService['findClosestRoot'] = unsupported
  @Unsupported
  refresh: IExplorerService['refresh'] = unsupported
  @Unsupported
  setToCopy: IExplorerService['setToCopy'] = unsupported
  @Unsupported
  isCut: IExplorerService['isCut'] = unsupported
  @Unsupported
  applyBulkEdit: IExplorerService['applyBulkEdit'] = unsupported
  @Unsupported
  select: IExplorerService['select'] = unsupported
  @Unsupported
  getViewId: IExplorerService['getViewId'] = unsupported
  registerView: IExplorerService['registerView'] = async () => {}
}
registerSingleton(IExplorerService, ExplorerService, InstantiationType.Delayed)
class ExtensionStorageService implements IExtensionStorageService {
  _serviceBrand: undefined
  getExtensionState: IExtensionStorageService['getExtensionState'] = () => undefined
  getExtensionStateRaw: IExtensionStorageService['getExtensionStateRaw'] = () => undefined
  @Unsupported
  setExtensionState: IExtensionStorageService['setExtensionState'] = unsupported
  onDidChangeExtensionStorageToSync: IExtensionStorageService['onDidChangeExtensionStorageToSync'] =
    Event.None
  @Unsupported
  setKeysForSync: IExtensionStorageService['setKeysForSync'] = unsupported
  getKeysForSync: IExtensionStorageService['getKeysForSync'] = () => undefined
  @Unsupported
  addToMigrationList: IExtensionStorageService['addToMigrationList'] = unsupported
  getSourceExtensionToMigrate: IExtensionStorageService['getSourceExtensionToMigrate'] = () =>
    undefined
}
registerSingleton(IExtensionStorageService, ExtensionStorageService, InstantiationType.Delayed)
class GlobalExtensionEnablementService implements IGlobalExtensionEnablementService {
  _serviceBrand: undefined
  onDidChangeEnablement: IGlobalExtensionEnablementService['onDidChangeEnablement'] = Event.None
  getDisabledExtensions: IGlobalExtensionEnablementService['getDisabledExtensions'] = () => {
    return []
  }
  enableExtension: IGlobalExtensionEnablementService['enableExtension'] = () => {
    return Promise.resolve(true)
  }
  disableExtension: IGlobalExtensionEnablementService['disableExtension'] = () => {
    return Promise.resolve(true)
  }
}
registerSingleton(
  IGlobalExtensionEnablementService,
  GlobalExtensionEnablementService,
  InstantiationType.Delayed
)
class LanguagePackService implements ILanguagePackService {
  _serviceBrand: undefined
  getAvailableLanguages: ILanguagePackService['getAvailableLanguages'] = async (): Promise<
    ILanguagePackItem[]
  > => {
    return []
  }
  getInstalledLanguages: ILanguagePackService['getInstalledLanguages'] = async (): Promise<
    ILanguagePackItem[]
  > => {
    return []
  }
  getBuiltInExtensionTranslationsUri: ILanguagePackService['getBuiltInExtensionTranslationsUri'] =
    async (id: string, language: string): Promise<URI | undefined> => {
      const uri = getBuiltInExtensionTranslationsUris(language)?.[id]
      return uri != null ? URI.parse(uri) : undefined
    }
}
registerSingleton(ILanguagePackService, LanguagePackService, InstantiationType.Delayed)
class TreeViewsDnDService implements ITreeViewsDnDService {
  _serviceBrand: undefined
  @Unsupported
  removeDragOperationTransfer: ITreeViewsDnDService['removeDragOperationTransfer'] = unsupported
  @Unsupported
  addDragOperationTransfer: ITreeViewsDnDService['addDragOperationTransfer'] = unsupported
}
registerSingleton(ITreeViewsDnDService, TreeViewsDnDService, InstantiationType.Delayed)
class BreadcrumbsService implements IBreadcrumbsService {
  onDidChangeEditorTypeControl: IBreadcrumbsService['onDidChangeEditorTypeControl'] = Event.None
  registerEditorTypeControl: IBreadcrumbsService['registerEditorTypeControl'] = () =>
    Disposable.None
  getEditorTypeControl: IBreadcrumbsService['getEditorTypeControl'] = () => undefined
  _serviceBrand: undefined
  register: IBreadcrumbsService['register'] = () => Disposable.None
  getWidget: IBreadcrumbsService['getWidget'] = () => undefined
}
registerSingleton(IBreadcrumbsService, BreadcrumbsService, InstantiationType.Eager)
class OutlineService implements IOutlineService {
  _serviceBrand: undefined
  onDidChange: IOutlineService['onDidChange'] = Event.None
  notifyOutlineChanged: IOutlineService['notifyOutlineChanged'] = () => {}
  canCreateOutline: IOutlineService['canCreateOutline'] = () => false
  createOutline: IOutlineService['createOutline'] = async () => undefined
  registerOutlineCreator: IOutlineService['registerOutlineCreator'] = () => Disposable.None
}
registerSingleton(IOutlineService, OutlineService, InstantiationType.Eager)
class UpdateService implements IUpdateService {
  setEarlyStagingDefault: IUpdateService['setEarlyStagingDefault'] = async () => {}
  _serviceBrand: undefined
  onStateChange: IUpdateService['onStateChange'] = Event.None
  state: IUpdateService['state'] = State.Uninitialized
  @Unsupported
  checkForUpdates: IUpdateService['checkForUpdates'] = unsupported
  @Unsupported
  downloadUpdate: IUpdateService['downloadUpdate'] = unsupported
  @Unsupported
  applyUpdate: IUpdateService['applyUpdate'] = unsupported
  @Unsupported
  quitAndInstall: IUpdateService['quitAndInstall'] = unsupported
  isLatestVersion: IUpdateService['isLatestVersion'] = async () => true
  @Unsupported
  _applySpecificUpdate: IUpdateService['_applySpecificUpdate'] = unsupported
  @Unsupported
  setInternalOrg: IUpdateService['setInternalOrg'] = unsupported
}
registerSingleton(IUpdateService, UpdateService, InstantiationType.Eager)
class StatusbarService implements IStatusbarService {
  _serviceBrand: undefined
  @Unsupported
  overrideEntry: IStatusbarService['overrideEntry'] = unsupported
  @Unsupported
  getPart: IStatusbarService['getPart'] = unsupported
  @Unsupported
  createAuxiliaryStatusbarPart: IStatusbarService['createAuxiliaryStatusbarPart'] = unsupported
  @Unsupported
  createScoped: IStatusbarService['createScoped'] = unsupported
  @Unsupported
  dispose: IStatusbarService['dispose'] = unsupported
  onDidChangeEntryVisibility: IStatusbarService['onDidChangeEntryVisibility'] = Event.None
  addEntry: IStatusbarService['addEntry'] = () => ({
    dispose: () => {},
    update: () => {}
  })
  isEntryVisible: IStatusbarService['isEntryVisible'] = () => false
  updateEntryVisibility: IStatusbarService['updateEntryVisibility'] = () => {
    /* ignore */
  }
  focus: IStatusbarService['focus'] = () => {
    /* ignore */
  }
  focusNextEntry: IStatusbarService['focusNextEntry'] = () => {
    /* ignore */
  }
  focusPreviousEntry: IStatusbarService['focusPreviousEntry'] = () => {
    /* ignore */
  }
  isEntryFocused: IStatusbarService['isEntryFocused'] = () => false
  overrideStyle: IStatusbarService['overrideStyle'] = () => Disposable.None
}
registerSingleton(IStatusbarService, StatusbarService, InstantiationType.Eager)
class ExtensionGalleryService implements IExtensionGalleryService {
  _serviceBrand: undefined
  isEnabled: IExtensionGalleryService['isEnabled'] = () => false
  @Unsupported
  query: IExtensionGalleryService['query'] = unsupported
  @Unsupported
  getExtensions: IExtensionGalleryService['getExtensions'] = unsupported
  @Unsupported
  isExtensionCompatible: IExtensionGalleryService['isExtensionCompatible'] = unsupported
  @Unsupported
  getCompatibleExtension: IExtensionGalleryService['getCompatibleExtension'] = unsupported
  @Unsupported
  getAllCompatibleVersions: IExtensionGalleryService['getAllCompatibleVersions'] = unsupported
  @Unsupported
  download: IExtensionGalleryService['download'] = unsupported
  @Unsupported
  downloadSignatureArchive: IExtensionGalleryService['downloadSignatureArchive'] = unsupported
  @Unsupported
  reportStatistic: IExtensionGalleryService['reportStatistic'] = unsupported
  @Unsupported
  getReadme: IExtensionGalleryService['getReadme'] = unsupported
  @Unsupported
  getManifest: IExtensionGalleryService['getManifest'] = unsupported
  @Unsupported
  getChangelog: IExtensionGalleryService['getChangelog'] = unsupported
  @Unsupported
  getCoreTranslation: IExtensionGalleryService['getCoreTranslation'] = unsupported
  @Unsupported
  getExtensionsControlManifest: IExtensionGalleryService['getExtensionsControlManifest'] =
    unsupported
  getAllVersions: IExtensionGalleryService['getAllVersions'] = async () => []
}
registerSingleton(IExtensionGalleryService, ExtensionGalleryService, InstantiationType.Eager)
class TerminalService implements ITerminalService {
  _serviceBrand: undefined
  onAnyInstanceAddedCapabilityType: ITerminalService['onAnyInstanceAddedCapabilityType'] =
    Event.None
  onAnyInstanceShellTypeChanged: ITerminalService['onAnyInstanceShellTypeChanged'] = Event.None
  @Unsupported
  revealTerminal: ITerminalService['revealTerminal'] = unsupported
  @Unsupported
  focusInstance: ITerminalService['focusInstance'] = unsupported
  createOnInstanceCapabilityEvent: ITerminalService['createOnInstanceCapabilityEvent'] = <
    K
  >(): IDynamicListEventMultiplexer<{
    instance: ITerminalInstance
    data: K
  }> => {
    return {
      event: Event.None,
      dispose() {}
    }
  }
  onAnyInstanceData: ITerminalService['onAnyInstanceData'] = Event.None
  @Unsupported
  moveIntoNewEditor: ITerminalService['moveIntoNewEditor'] = unsupported
  detachedInstances: ITerminalService['detachedInstances'] = []
  onAnyInstanceDataInput: ITerminalService['onAnyInstanceDataInput'] = Event.None
  onAnyInstanceIconChange: ITerminalService['onAnyInstanceIconChange'] = Event.None
  onAnyInstanceMaximumDimensionsChange: ITerminalService['onAnyInstanceMaximumDimensionsChange'] =
    Event.None
  onAnyInstancePrimaryStatusChange: ITerminalService['onAnyInstancePrimaryStatusChange'] =
    Event.None
  onAnyInstanceProcessIdReady: ITerminalService['onAnyInstanceProcessIdReady'] = Event.None
  onAnyInstanceSelectionChange: ITerminalService['onAnyInstanceSelectionChange'] = Event.None
  onAnyInstanceTitleChange: ITerminalService['onAnyInstanceTitleChange'] = Event.None
  createOnInstanceEvent: ITerminalService['createOnInstanceEvent'] = <T>(
    getEvent: (instance: ITerminalInstance) => Event<T>
  ): DynamicListEventMultiplexer<ITerminalInstance, T> => {
    return new DynamicListEventMultiplexer(
      this.instances as ITerminalInstance[],
      this.onDidCreateInstance,
      this.onDidDisposeInstance,
      getEvent
    )
  }
  @Unsupported
  createDetachedTerminal: ITerminalService['createDetachedTerminal'] = unsupported
  whenConnected: ITerminalService['whenConnected'] = Promise.resolve()
  restoredGroupCount: ITerminalService['restoredGroupCount'] = 0
  instances: ITerminalService['instances'] = []
  @Unsupported
  revealActiveTerminal: ITerminalService['revealActiveTerminal'] = unsupported
  isProcessSupportRegistered: ITerminalService['isProcessSupportRegistered'] = false
  connectionState: ITerminalService['connectionState'] = TerminalConnectionState.Connected
  onDidChangeActiveGroup: ITerminalService['onDidChangeActiveGroup'] = Event.None
  onDidCreateInstance: ITerminalService['onDidCreateInstance'] = Event.None
  onDidChangeInstanceDimensions: ITerminalService['onDidChangeInstanceDimensions'] = Event.None
  onDidRequestStartExtensionTerminal: ITerminalService['onDidRequestStartExtensionTerminal'] =
    Event.None
  onDidRegisterProcessSupport: ITerminalService['onDidRegisterProcessSupport'] = Event.None
  onDidChangeConnectionState: ITerminalService['onDidChangeConnectionState'] = Event.None
  @Unsupported
  createTerminal: ITerminalService['createTerminal'] = unsupported
  @Unsupported
  getInstanceFromId: ITerminalService['getInstanceFromId'] = unsupported
  getReconnectedTerminals: ITerminalService['getReconnectedTerminals'] = () => undefined
  @Unsupported
  getActiveOrCreateInstance: ITerminalService['getActiveOrCreateInstance'] = unsupported
  @Unsupported
  moveToEditor: ITerminalService['moveToEditor'] = unsupported
  @Unsupported
  moveToTerminalView: ITerminalService['moveToTerminalView'] = unsupported
  @Unsupported
  getPrimaryBackend: ITerminalService['getPrimaryBackend'] = unsupported
  @Unsupported
  refreshActiveGroup: ITerminalService['refreshActiveGroup'] = unsupported
  registerProcessSupport: ITerminalService['registerProcessSupport'] = () => {}
  @Unsupported
  showProfileQuickPick: ITerminalService['showProfileQuickPick'] = unsupported
  @Unsupported
  setContainers: ITerminalService['setContainers'] = unsupported
  @Unsupported
  requestStartExtensionTerminal: ITerminalService['requestStartExtensionTerminal'] = unsupported
  @Unsupported
  isAttachedToTerminal: ITerminalService['isAttachedToTerminal'] = unsupported
  @Unsupported
  safeDisposeTerminal: ITerminalService['safeDisposeTerminal'] = unsupported
  @Unsupported
  getDefaultInstanceHost: ITerminalService['getDefaultInstanceHost'] = unsupported
  @Unsupported
  getInstanceHost: ITerminalService['getInstanceHost'] = unsupported
  @Unsupported
  resolveLocation: ITerminalService['resolveLocation'] = unsupported
  @Unsupported
  setNativeDelegate: ITerminalService['setNativeDelegate'] = unsupported
  activeInstance: ITerminalService['activeInstance'] = undefined
  onDidDisposeInstance: ITerminalService['onDidDisposeInstance'] = Event.None
  onDidFocusInstance: ITerminalService['onDidFocusInstance'] = Event.None
  onDidChangeActiveInstance: ITerminalService['onDidChangeActiveInstance'] = Event.None
  onDidChangeInstances: ITerminalService['onDidChangeInstances'] = Event.None
  onDidChangeInstanceCapability: ITerminalService['onDidChangeInstanceCapability'] = Event.None
  @Unsupported
  setActiveInstance: ITerminalService['setActiveInstance'] = unsupported
  @Unsupported
  focusActiveInstance: ITerminalService['focusActiveInstance'] = unsupported
  @Unsupported
  getInstanceFromResource: ITerminalService['getInstanceFromResource'] = unsupported

  @Unsupported
  createAndFocusTerminal: ITerminalService['createAndFocusTerminal'] = unsupported

  foregroundInstances: ITerminalService['foregroundInstances'] = []
  @Unsupported
  showBackgroundTerminal: ITerminalService['showBackgroundTerminal'] = unsupported
  @Unsupported
  openResource: ITerminalService['openResource'] = unsupported
  setNextCommandId: ITerminalService['setNextCommandId'] = async () => {}
  @Unsupported
  moveToBackground: ITerminalService['moveToBackground'] = unsupported
}
registerSingleton(ITerminalService, TerminalService, InstantiationType.Delayed)
class TerminalConfigurationService implements ITerminalConfigurationService {
  _serviceBrand: undefined
  defaultLocation: ITerminalConfigurationService['defaultLocation'] = TerminalLocation.Panel
  @Unsupported
  get config(): ITerminalConfigurationService['config'] {
    return unsupported()
  }
  onConfigChanged: ITerminalConfigurationService['onConfigChanged'] = Event.None
  @Unsupported
  setPanelContainer: ITerminalConfigurationService['setPanelContainer'] = unsupported
  @Unsupported
  configFontIsMonospace: ITerminalConfigurationService['configFontIsMonospace'] = unsupported
  @Unsupported
  getFont: ITerminalConfigurationService['getFont'] = unsupported
  shouldCommandSkipShell: ITerminalConfigurationService['shouldCommandSkipShell'] = () => false
}
registerSingleton(
  ITerminalConfigurationService,
  TerminalConfigurationService,
  InstantiationType.Delayed
)
class TerminalEditorService implements ITerminalEditorService {
  _serviceBrand: undefined
  @Unsupported
  focusInstance: ITerminalEditorService['focusInstance'] = unsupported
  instances: ITerminalEditorService['instances'] = []
  @Unsupported
  openEditor: ITerminalEditorService['openEditor'] = unsupported
  @Unsupported
  detachInstance: ITerminalEditorService['detachInstance'] = unsupported
  @Unsupported
  splitInstance: ITerminalEditorService['splitInstance'] = unsupported
  @Unsupported
  revealActiveEditor: ITerminalEditorService['revealActiveEditor'] = unsupported
  @Unsupported
  resolveResource: ITerminalEditorService['resolveResource'] = unsupported
  @Unsupported
  reviveInput: ITerminalEditorService['reviveInput'] = unsupported
  @Unsupported
  getInputFromResource: ITerminalEditorService['getInputFromResource'] = unsupported
  activeInstance: ITerminalEditorService['activeInstance'] = undefined
  onDidDisposeInstance: ITerminalEditorService['onDidDisposeInstance'] = Event.None
  onDidFocusInstance: ITerminalEditorService['onDidFocusInstance'] = Event.None
  onDidChangeActiveInstance: ITerminalEditorService['onDidChangeActiveInstance'] = Event.None
  onDidChangeInstances: ITerminalEditorService['onDidChangeInstances'] = Event.None
  onDidChangeInstanceCapability: ITerminalEditorService['onDidChangeInstanceCapability'] =
    Event.None
  @Unsupported
  setActiveInstance: ITerminalEditorService['setActiveInstance'] = unsupported
  @Unsupported
  focusActiveInstance: ITerminalEditorService['focusActiveInstance'] = unsupported
  @Unsupported
  getInstanceFromResource: ITerminalEditorService['getInstanceFromResource'] = unsupported
}
registerSingleton(ITerminalEditorService, TerminalEditorService, InstantiationType.Delayed)
class TerminalGroupService implements ITerminalGroupService {
  _serviceBrand: undefined
  @Unsupported
  focusInstance: ITerminalGroupService['focusInstance'] = unsupported
  lastAccessedMenu: ITerminalGroupService['lastAccessedMenu'] = 'inline-tab'
  instances: ITerminalGroupService['instances'] = []
  groups: ITerminalGroupService['groups'] = []
  activeGroup: ITerminalGroupService['activeGroup'] = undefined
  activeGroupIndex: ITerminalGroupService['activeGroupIndex'] = 0
  onDidChangeActiveGroup: ITerminalGroupService['onDidChangeActiveGroup'] = Event.None
  onDidDisposeGroup: ITerminalGroupService['onDidDisposeGroup'] = Event.None
  onDidChangeGroups: ITerminalGroupService['onDidChangeGroups'] = Event.None
  onDidShow: ITerminalGroupService['onDidShow'] = Event.None
  onDidChangePanelOrientation: ITerminalGroupService['onDidChangePanelOrientation'] = Event.None
  @Unsupported
  createGroup: ITerminalGroupService['createGroup'] = unsupported
  @Unsupported
  getGroupForInstance: ITerminalGroupService['getGroupForInstance'] = unsupported
  @Unsupported
  moveGroup: ITerminalGroupService['moveGroup'] = unsupported
  @Unsupported
  moveGroupToEnd: ITerminalGroupService['moveGroupToEnd'] = unsupported
  @Unsupported
  moveInstance: ITerminalGroupService['moveInstance'] = unsupported
  @Unsupported
  unsplitInstance: ITerminalGroupService['unsplitInstance'] = unsupported
  @Unsupported
  joinInstances: ITerminalGroupService['joinInstances'] = unsupported
  @Unsupported
  instanceIsSplit: ITerminalGroupService['instanceIsSplit'] = unsupported
  @Unsupported
  getGroupLabels: ITerminalGroupService['getGroupLabels'] = unsupported
  @Unsupported
  setActiveGroupByIndex: ITerminalGroupService['setActiveGroupByIndex'] = unsupported
  @Unsupported
  setActiveGroupToNext: ITerminalGroupService['setActiveGroupToNext'] = unsupported
  @Unsupported
  setActiveGroupToPrevious: ITerminalGroupService['setActiveGroupToPrevious'] = unsupported
  @Unsupported
  setActiveInstanceByIndex: ITerminalGroupService['setActiveInstanceByIndex'] = unsupported
  @Unsupported
  setContainer: ITerminalGroupService['setContainer'] = unsupported
  @Unsupported
  showPanel: ITerminalGroupService['showPanel'] = unsupported
  @Unsupported
  hidePanel: ITerminalGroupService['hidePanel'] = unsupported
  @Unsupported
  focusTabs: ITerminalGroupService['focusTabs'] = unsupported
  @Unsupported
  focusHover: ITerminalGroupService['focusHover'] = unsupported
  @Unsupported
  updateVisibility: ITerminalGroupService['updateVisibility'] = unsupported
  activeInstance: ITerminalInstance | undefined
  onDidDisposeInstance: ITerminalGroupService['onDidDisposeInstance'] = Event.None
  onDidFocusInstance: ITerminalGroupService['onDidFocusInstance'] = Event.None
  onDidChangeActiveInstance: ITerminalGroupService['onDidChangeActiveInstance'] = Event.None
  onDidChangeInstances: ITerminalGroupService['onDidChangeInstances'] = Event.None
  onDidChangeInstanceCapability: ITerminalGroupService['onDidChangeInstanceCapability'] = Event.None
  @Unsupported
  setActiveInstance: ITerminalGroupService['setActiveInstance'] = unsupported
  @Unsupported
  focusActiveInstance: ITerminalGroupService['focusActiveInstance'] = unsupported
  @Unsupported
  getInstanceFromResource: ITerminalGroupService['getInstanceFromResource'] = unsupported
}
registerSingleton(ITerminalGroupService, TerminalGroupService, InstantiationType.Delayed)
class TerminalInstanceService implements ITerminalInstanceService {
  _serviceBrand: undefined
  onDidRegisterBackend: ITerminalInstanceService['onDidRegisterBackend'] = Event.None
  getRegisteredBackends: ITerminalInstanceService['getRegisteredBackends'] = () => [].values()
  onDidCreateInstance: ITerminalInstanceService['onDidCreateInstance'] = Event.None
  @Unsupported
  convertProfileToShellLaunchConfig: ITerminalInstanceService['convertProfileToShellLaunchConfig'] =
    unsupported
  @Unsupported
  createInstance: ITerminalInstanceService['createInstance'] = unsupported
  @Unsupported
  getBackend: ITerminalInstanceService['getBackend'] = unsupported
  @Unsupported
  didRegisterBackend: ITerminalInstanceService['didRegisterBackend'] = unsupported
}
registerSingleton(ITerminalInstanceService, TerminalInstanceService, InstantiationType.Delayed)
class TerminalProfileService implements ITerminalProfileService {
  _serviceBrand: undefined
  availableProfiles: ITerminalProfileService['availableProfiles'] = []
  contributedProfiles: ITerminalProfileService['contributedProfiles'] = []
  profilesReady: ITerminalProfileService['profilesReady'] = Promise.resolve()
  @Unsupported
  getPlatformKey: ITerminalProfileService['getPlatformKey'] = unsupported
  refreshAvailableProfiles: ITerminalProfileService['refreshAvailableProfiles'] = () => {}
  getDefaultProfileName: ITerminalProfileService['getDefaultProfileName'] = () => undefined
  getDefaultProfile: ITerminalProfileService['getDefaultProfile'] = () => undefined
  onDidChangeAvailableProfiles: ITerminalProfileService['onDidChangeAvailableProfiles'] = Event.None
  getContributedDefaultProfile: ITerminalProfileService['getContributedDefaultProfile'] =
    async () => undefined
  registerContributedProfile: ITerminalProfileService['registerContributedProfile'] = async () => {}
  getContributedProfileProvider: ITerminalProfileService['getContributedProfileProvider'] = () =>
    undefined
  registerTerminalProfileProvider: ITerminalProfileService['registerTerminalProfileProvider'] =
    () => Disposable.None
  registerInternalContributedProfile: ITerminalProfileService['registerInternalContributedProfile'] =
    () => Disposable.None
  overrideDefaultProfile: ITerminalProfileService['overrideDefaultProfile'] = () => Disposable.None
}
registerSingleton(ITerminalProfileService, TerminalProfileService, InstantiationType.Delayed)
class TerminalLogService implements ITerminalLogService {
  _logBrand: undefined
  _serviceBrand: undefined
  onDidChangeLogLevel: ITerminalLogService['onDidChangeLogLevel'] = Event.None
  @Unsupported
  getLevel: ITerminalLogService['getLevel'] = unsupported
  @Unsupported
  setLevel: ITerminalLogService['setLevel'] = unsupported
  @Unsupported
  trace: ITerminalLogService['trace'] = unsupported
  @Unsupported
  debug: ITerminalLogService['debug'] = unsupported
  @Unsupported
  info: ITerminalLogService['info'] = unsupported
  @Unsupported
  warn: ITerminalLogService['warn'] = unsupported
  @Unsupported
  error: ITerminalLogService['error'] = unsupported
  @Unsupported
  flush: ITerminalLogService['flush'] = unsupported
  @Unsupported
  dispose: ITerminalLogService['dispose'] = unsupported
}
registerSingleton(ITerminalLogService, TerminalLogService, InstantiationType.Delayed)
class TerminalLinkProviderService implements ITerminalLinkProviderService {
  _serviceBrand: undefined
  linkProviders: ITerminalLinkProviderService['linkProviders'] = new Set([])
  onDidAddLinkProvider: ITerminalLinkProviderService['onDidAddLinkProvider'] = Event.None
  onDidRemoveLinkProvider: ITerminalLinkProviderService['onDidRemoveLinkProvider'] = Event.None
  registerLinkProvider: ITerminalLinkProviderService['registerLinkProvider'] = () => Disposable.None
}
registerSingleton(
  ITerminalLinkProviderService,
  TerminalLinkProviderService,
  InstantiationType.Delayed
)
class TerminalContributionService implements ITerminalContributionService {
  _serviceBrand: undefined
  terminalProfiles: ITerminalContributionService['terminalProfiles'] = []
  terminalCompletionProviders: ITerminalContributionService['terminalCompletionProviders'] = []
  onDidChangeTerminalCompletionProviders: ITerminalContributionService['onDidChangeTerminalCompletionProviders'] =
    Event.None
}
registerSingleton(
  ITerminalContributionService,
  TerminalContributionService,
  InstantiationType.Delayed
)
class TerminalProfileResolverService implements ITerminalProfileResolverService {
  _serviceBrand: undefined
  defaultProfileName: string | undefined
  @Unsupported
  resolveIcon: ITerminalProfileResolverService['resolveIcon'] = unsupported
  @Unsupported
  resolveShellLaunchConfig: ITerminalProfileResolverService['resolveShellLaunchConfig'] =
    unsupported
  getDefaultProfile: ITerminalProfileResolverService['getDefaultProfile'] = async () => ({
    profileName: 'bash',
    path: '/bin/bash',
    isDefault: true
  })
  @Unsupported
  getDefaultShell: ITerminalProfileResolverService['getDefaultShell'] = unsupported
  @Unsupported
  getDefaultShellArgs: ITerminalProfileResolverService['getDefaultShellArgs'] = unsupported
  @Unsupported
  getDefaultIcon: ITerminalProfileResolverService['getDefaultIcon'] = unsupported
  @Unsupported
  getEnvironment: ITerminalProfileResolverService['getEnvironment'] = unsupported
}
registerSingleton(
  ITerminalProfileResolverService,
  TerminalProfileResolverService,
  InstantiationType.Delayed
)
class EnvironmentVariableService implements IEnvironmentVariableService {
  _serviceBrand: undefined
  collections: IEnvironmentVariableService['collections'] = new Map()
  @Unsupported
  get mergedCollection(): IEnvironmentVariableService['mergedCollection'] {
    return unsupported()
  }
  @Unsupported
  getMergedCollection: IEnvironmentVariableService['getMergedCollection'] = unsupported
  onDidChangeCollections: IEnvironmentVariableService['onDidChangeCollections'] = Event.None
  set: IEnvironmentVariableService['set'] = () => {}
  delete: IEnvironmentVariableService['delete'] = () => {}
}
registerSingleton(
  IEnvironmentVariableService,
  EnvironmentVariableService,
  InstantiationType.Delayed
)
class TerminalQuickFixService implements ITerminalQuickFixService {
  _serviceBrand: undefined
  onDidRegisterProvider: ITerminalQuickFixService['onDidRegisterProvider'] = Event.None
  onDidRegisterCommandSelector: ITerminalQuickFixService['onDidRegisterCommandSelector'] =
    Event.None
  onDidUnregisterProvider: ITerminalQuickFixService['onDidUnregisterProvider'] = Event.None
  extensionQuickFixes: ITerminalQuickFixService['extensionQuickFixes'] = Promise.resolve([])
  providers: ITerminalQuickFixService['providers'] = new Map()
  registerQuickFixProvider: ITerminalQuickFixService['registerQuickFixProvider'] = () =>
    Disposable.None
  registerCommandSelector: ITerminalQuickFixService['registerCommandSelector'] = () => {}
}
registerSingleton(ITerminalQuickFixService, TerminalQuickFixService, InstantiationType.Delayed)
class UserDataSyncWorkbenchService implements IUserDataSyncWorkbenchService {
  _serviceBrand: undefined
  onDidTurnOnSync: IUserDataSyncWorkbenchService['onDidTurnOnSync'] = Event.None
  enabled: IUserDataSyncWorkbenchService['enabled'] = false
  authenticationProviders: IUserDataSyncWorkbenchService['authenticationProviders'] = []
  current: IUserDataSyncWorkbenchService['current'] = undefined
  accountStatus: IUserDataSyncWorkbenchService['accountStatus'] = AccountStatus.Unavailable
  onDidChangeAccountStatus: IUserDataSyncWorkbenchService['onDidChangeAccountStatus'] = Event.None
  @Unsupported
  turnOn: IUserDataSyncWorkbenchService['turnOn'] = unsupported
  @Unsupported
  turnoff: IUserDataSyncWorkbenchService['turnoff'] = unsupported
  @Unsupported
  signIn: IUserDataSyncWorkbenchService['signIn'] = unsupported
  @Unsupported
  resetSyncedData: IUserDataSyncWorkbenchService['resetSyncedData'] = unsupported
  @Unsupported
  showSyncActivity: IUserDataSyncWorkbenchService['showSyncActivity'] = unsupported
  @Unsupported
  syncNow: IUserDataSyncWorkbenchService['syncNow'] = unsupported
  @Unsupported
  synchroniseUserDataSyncStoreType: IUserDataSyncWorkbenchService['synchroniseUserDataSyncStoreType'] =
    unsupported
  @Unsupported
  showConflicts: IUserDataSyncWorkbenchService['showConflicts'] = unsupported
  @Unsupported
  accept: IUserDataSyncWorkbenchService['accept'] = unsupported
  @Unsupported
  getAllLogResources: IUserDataSyncWorkbenchService['getAllLogResources'] = unsupported
  @Unsupported
  downloadSyncActivity: IUserDataSyncWorkbenchService['downloadSyncActivity'] = unsupported
}
registerSingleton(
  IUserDataSyncWorkbenchService,
  UserDataSyncWorkbenchService,
  InstantiationType.Delayed
)
class UserDataSyncEnablementService implements IUserDataSyncEnablementService {
  _serviceBrand: undefined
  onDidChangeEnablement: IUserDataSyncEnablementService['onDidChangeEnablement'] = Event.None
  isEnabled: IUserDataSyncEnablementService['isEnabled'] = () => false
  canToggleEnablement: IUserDataSyncEnablementService['canToggleEnablement'] = () => false
  @Unsupported
  setEnablement: IUserDataSyncEnablementService['setEnablement'] = unsupported
  isResourceEnablementConfigured: IUserDataSyncEnablementService['isResourceEnablementConfigured'] =
    () => false
  onDidChangeResourceEnablement: IUserDataSyncEnablementService['onDidChangeResourceEnablement'] =
    Event.None
  isResourceEnabled: IUserDataSyncEnablementService['isResourceEnabled'] = () => false
  @Unsupported
  setResourceEnablement: IUserDataSyncEnablementService['setResourceEnablement'] = unsupported
  getResourceSyncStateVersion: IUserDataSyncEnablementService['getResourceSyncStateVersion'] = () =>
    undefined
}
registerSingleton(
  IUserDataSyncEnablementService,
  UserDataSyncEnablementService,
  InstantiationType.Delayed
)
class KeybindingEditingService implements IKeybindingEditingService {
  _serviceBrand: undefined
  @Unsupported
  addKeybinding: IKeybindingEditingService['addKeybinding'] = unsupported
  @Unsupported
  editKeybinding: IKeybindingEditingService['editKeybinding'] = unsupported
  @Unsupported
  removeKeybinding: IKeybindingEditingService['removeKeybinding'] = unsupported
  @Unsupported
  resetKeybinding: IKeybindingEditingService['resetKeybinding'] = unsupported
}
registerSingleton(IKeybindingEditingService, KeybindingEditingService, InstantiationType.Delayed)
class PreferencesSearchService implements IPreferencesSearchService {
  _serviceBrand: undefined
  @Unsupported
  getLocalSearchProvider: IPreferencesSearchService['getLocalSearchProvider'] = unsupported
  @Unsupported
  getRemoteSearchProvider: IPreferencesSearchService['getRemoteSearchProvider'] = unsupported
  @Unsupported
  getAiSearchProvider: IPreferencesSearchService['getAiSearchProvider'] = unsupported
}
registerSingleton(IPreferencesSearchService, PreferencesSearchService, InstantiationType.Delayed)
class NotebookService implements INotebookService {
  _serviceBrand: undefined
  @Unsupported
  createNotebookTextDocumentSnapshot: INotebookService['createNotebookTextDocumentSnapshot'] =
    unsupported
  @Unsupported
  restoreNotebookTextModelFromSnapshot: INotebookService['restoreNotebookTextModelFromSnapshot'] =
    unsupported
  @Unsupported
  hasSupportedNotebooks: INotebookService['hasSupportedNotebooks'] = unsupported
  tryGetDataProviderSync: INotebookService['tryGetDataProviderSync'] = () => undefined
  canResolve: INotebookService['canResolve'] = async () => false
  onAddViewType: INotebookService['onAddViewType'] = Event.None
  onWillRemoveViewType: INotebookService['onWillRemoveViewType'] = Event.None
  onDidChangeOutputRenderers: INotebookService['onDidChangeOutputRenderers'] = Event.None
  onWillAddNotebookDocument: INotebookService['onWillAddNotebookDocument'] = Event.None
  onDidAddNotebookDocument: INotebookService['onDidAddNotebookDocument'] = Event.None
  onWillRemoveNotebookDocument: INotebookService['onWillRemoveNotebookDocument'] = Event.None
  onDidRemoveNotebookDocument: INotebookService['onDidRemoveNotebookDocument'] = Event.None
  registerNotebookSerializer: INotebookService['registerNotebookSerializer'] = () => Disposable.None
  @Unsupported
  withNotebookDataProvider: INotebookService['withNotebookDataProvider'] = unsupported
  @Unsupported
  getOutputMimeTypeInfo: INotebookService['getOutputMimeTypeInfo'] = unsupported
  getViewTypeProvider: INotebookService['getViewTypeProvider'] = () => undefined
  getRendererInfo: INotebookService['getRendererInfo'] = () => undefined
  getRenderers: INotebookService['getRenderers'] = () => []
  getStaticPreloads: INotebookService['getStaticPreloads'] = () => []
  @Unsupported
  updateMimePreferredRenderer: INotebookService['updateMimePreferredRenderer'] = unsupported
  @Unsupported
  saveMimeDisplayOrder: INotebookService['saveMimeDisplayOrder'] = unsupported
  @Unsupported
  createNotebookTextModel: INotebookService['createNotebookTextModel'] = unsupported
  getNotebookTextModel: INotebookService['getNotebookTextModel'] = () => undefined
  getNotebookTextModels: INotebookService['getNotebookTextModels'] = () => []
  listNotebookDocuments: INotebookService['listNotebookDocuments'] = () => []
  registerContributedNotebookType: INotebookService['registerContributedNotebookType'] = () =>
    Disposable.None
  getContributedNotebookType: INotebookService['getContributedNotebookType'] = () => undefined
  getContributedNotebookTypes: INotebookService['getContributedNotebookTypes'] = () => []
  getNotebookProviderResourceRoots: INotebookService['getNotebookProviderResourceRoots'] = () => []
  @Unsupported
  setToCopy: INotebookService['setToCopy'] = unsupported
  @Unsupported
  getToCopy: INotebookService['getToCopy'] = unsupported
  @Unsupported
  clearEditorCache: INotebookService['clearEditorCache'] = unsupported
}
registerSingleton(INotebookService, NotebookService, InstantiationType.Delayed)
class ReplaceService implements IReplaceService {
  _serviceBrand: undefined
  @Unsupported
  replace: IReplaceService['replace'] = unsupported
  @Unsupported
  openReplacePreview: IReplaceService['openReplacePreview'] = unsupported
  @Unsupported
  updateReplacePreview: IReplaceService['updateReplacePreview'] = unsupported
}
registerSingleton(IReplaceService, ReplaceService, InstantiationType.Delayed)
class SearchHistoryService implements ISearchHistoryService {
  _serviceBrand: undefined
  onDidClearHistory: ISearchHistoryService['onDidClearHistory'] = Event.None
  @Unsupported
  clearHistory: ISearchHistoryService['clearHistory'] = unsupported
  @Unsupported
  load: ISearchHistoryService['load'] = unsupported
  @Unsupported
  save: ISearchHistoryService['save'] = unsupported
}
registerSingleton(ISearchHistoryService, SearchHistoryService, InstantiationType.Delayed)
class NotebookEditorService implements INotebookEditorService {
  _serviceBrand: undefined
  @Unsupported
  updateReplContextKey: INotebookEditorService['updateReplContextKey'] = unsupported
  @Unsupported
  retrieveWidget: INotebookEditorService['retrieveWidget'] = unsupported
  retrieveExistingWidgetFromURI: INotebookEditorService['retrieveExistingWidgetFromURI'] = () =>
    undefined
  retrieveAllExistingWidgets: INotebookEditorService['retrieveAllExistingWidgets'] = () => []
  onDidAddNotebookEditor: INotebookEditorService['onDidAddNotebookEditor'] = Event.None
  onDidRemoveNotebookEditor: INotebookEditorService['onDidRemoveNotebookEditor'] = Event.None
  @Unsupported
  addNotebookEditor: INotebookEditorService['addNotebookEditor'] = unsupported
  @Unsupported
  removeNotebookEditor: INotebookEditorService['removeNotebookEditor'] = unsupported
  getNotebookEditor: INotebookEditorService['getNotebookEditor'] = () => undefined
  listNotebookEditors: INotebookEditorService['listNotebookEditors'] = () => []
  getNotebookForPossibleCell: INotebookEditorService['getNotebookForPossibleCell'] = () => undefined
}
registerSingleton(INotebookEditorService, NotebookEditorService, InstantiationType.Delayed)
class SearchWorkbenchService implements ISearchViewModelWorkbenchService {
  _serviceBrand: undefined
  @Unsupported
  get searchModel(): ISearchViewModelWorkbenchService['searchModel'] {
    return unsupported()
  }
}
registerSingleton(
  ISearchViewModelWorkbenchService,
  SearchWorkbenchService,
  InstantiationType.Delayed
)
class NotebookEditorModelResolverService implements INotebookEditorModelResolverService {
  _serviceBrand: undefined
  @Unsupported
  createUntitledNotebookTextModel: INotebookEditorModelResolverService['createUntitledNotebookTextModel'] =
    unsupported
  onDidSaveNotebook: INotebookEditorModelResolverService['onDidSaveNotebook'] = Event.None
  onDidChangeDirty: INotebookEditorModelResolverService['onDidChangeDirty'] = Event.None
  onWillFailWithConflict: INotebookEditorModelResolverService['onWillFailWithConflict'] = Event.None
  @Unsupported
  isDirty: INotebookEditorModelResolverService['isDirty'] = unsupported
  @Unsupported
  resolve: INotebookEditorModelResolverService['resolve'] = unsupported
}
registerSingleton(
  INotebookEditorModelResolverService,
  NotebookEditorModelResolverService,
  InstantiationType.Delayed
)
class WorkingCopyEditorService implements IWorkingCopyEditorService {
  _serviceBrand: undefined
  onDidRegisterHandler: IWorkingCopyEditorService['onDidRegisterHandler'] = Event.None
  registerHandler: IWorkingCopyEditorService['registerHandler'] = () => Disposable.None
  findEditor: IWorkingCopyEditorService['findEditor'] = () => undefined
}
registerSingleton(IWorkingCopyEditorService, WorkingCopyEditorService, InstantiationType.Delayed)
class UserActivityService implements IUserActivityService {
  _serviceBrand: undefined
  isActive: IUserActivityService['isActive'] = false
  onDidChangeIsActive: IUserActivityService['onDidChangeIsActive'] = Event.None
  @Unsupported
  markActive: IUserActivityService['markActive'] = unsupported
}
registerSingleton(IUserActivityService, UserActivityService, InstantiationType.Delayed)
class CanonicalUriService implements ICanonicalUriService {
  _serviceBrand: undefined
  onDidRegisterCanonicalUriProvider: ICanonicalUriService['onDidRegisterCanonicalUriProvider'] =
    Event.None
  registerCanonicalUriProvider: ICanonicalUriService['registerCanonicalUriProvider'] = () =>
    Disposable.None
  provideCanonicalUri: ICanonicalUriService['provideCanonicalUri'] = async () => undefined
}
registerSingleton(ICanonicalUriService, CanonicalUriService, InstantiationType.Delayed)
class ExtensionStatusBarItemService implements IExtensionStatusBarItemService {
  _serviceBrand: undefined
  onDidChange: IExtensionStatusBarItemService['onDidChange'] = Event.None
  setOrUpdateEntry: IExtensionStatusBarItemService['setOrUpdateEntry'] =
    (): StatusBarUpdateKind => {
      // ignore
      return StatusBarUpdateKind.DidUpdate
    }
  unsetEntry: IExtensionStatusBarItemService['unsetEntry'] = (): void => {}
  getEntries: IExtensionStatusBarItemService['getEntries'] =
    (): Iterable<ExtensionStatusBarEntry> => {
      return []
    }
}
registerSingleton(
  IExtensionStatusBarItemService,
  ExtensionStatusBarItemService,
  InstantiationType.Delayed
)
class WorkbenchAssignmentService implements IWorkbenchAssignmentService {
  _serviceBrand: undefined
  onDidRefetchAssignments: IWorkbenchAssignmentService['onDidRefetchAssignments'] = Event.None
  getCurrentExperiments: IWorkbenchAssignmentService['getCurrentExperiments'] = async () => []
  getTreatment: IWorkbenchAssignmentService['getTreatment'] = async () => undefined
  getTreatmentWithAssignment: IWorkbenchAssignmentService['getTreatmentWithAssignment'] =
    async () => ({ value: undefined, hasAssignment: Promise.resolve(false) })
  addTelemetryAssignmentFilter: IWorkbenchAssignmentService['addTelemetryAssignmentFilter'] =
    () => {}
}
registerSingleton(
  IWorkbenchAssignmentService,
  WorkbenchAssignmentService,
  InstantiationType.Delayed
)
class ChatService implements IChatService {
  consumePendingRequest: IChatService['consumePendingRequest'] = () => {}
  _serviceBrand: undefined
  onDidAcceptRequest: IChatService['onDidAcceptRequest'] = Event.None
  @Unsupported
  activateDefaultAgent: IChatService['activateDefaultAgent'] = unsupported
  @Unsupported
  getChatStorageFolder: IChatService['getChatStorageFolder'] = unsupported
  @Unsupported
  logChatIndex: IChatService['logChatIndex'] = unsupported
  @Unsupported
  setChatSessionTitle: IChatService['setChatSessionTitle'] = unsupported
  @Unsupported
  adoptRequest: IChatService['adoptRequest'] = unsupported
  isEnabled: IChatService['isEnabled'] = () => false
  @Unsupported
  resendRequest: IChatService['resendRequest'] = unsupported
  @Unsupported
  clearAllHistoryEntries: IChatService['clearAllHistoryEntries'] = unsupported
  hasSessions: IChatService['hasSessions'] = () => false
  onDidDisposeSession: IChatService['onDidDisposeSession'] = Event.None
  @Unsupported
  transferChatSession: IChatService['transferChatSession'] = unsupported
  @Unsupported
  startNewLocalSession: IChatService['startNewLocalSession'] = unsupported
  getSession: IChatService['getSession'] = () => undefined
  @Unsupported
  sendRequest: IChatService['sendRequest'] = unsupported
  @Unsupported
  removeRequest: IChatService['removeRequest'] = unsupported
  @Unsupported
  cancelCurrentRequestForSession: IChatService['cancelCurrentRequestForSession'] = unsupported
  @Unsupported
  addCompleteRequest: IChatService['addCompleteRequest'] = unsupported
  @Unsupported
  removeHistoryEntry: IChatService['removeHistoryEntry'] = unsupported
  onDidPerformUserAction: IChatService['onDidPerformUserAction'] = Event.None
  @Unsupported
  notifyUserAction: IChatService['notifyUserAction'] = unsupported
  onDidSubmitRequest: IChatService['onDidSubmitRequest'] = Event.None
  requestInProgressObs: IChatService['requestInProgressObs'] = constObservable(false)
  editingSessions: IChatService['editingSessions'] = []
  getLocalSessionHistory: IChatService['getLocalSessionHistory'] = async () => []

  chatModels: IChatService['chatModels'] = constObservable([])
  getLiveSessionItems: IChatService['getLiveSessionItems'] = async () => []
  getHistorySessionItems: IChatService['getHistorySessionItems'] = async () => []
  getMetadataForSession: IChatService['getMetadataForSession'] = async () => undefined
  waitForModelDisposals: IChatService['waitForModelDisposals'] = async () => {}
  @Unsupported
  setSaveModelsEnabled: IChatService['setSaveModelsEnabled'] = unsupported

  @Unsupported
  appendProgress: IChatService['appendProgress'] = unsupported

  transferredSessionResource: IChatService['transferredSessionResource'] = undefined
  getSessionTitle: IChatService['getSessionTitle'] = () => undefined

  onDidCreateModel: IChatService['onDidCreateModel'] = Event.None
  onDidReceiveQuestionCarouselAnswer: IChatService['onDidReceiveQuestionCarouselAnswer'] =
    Event.None
  @Unsupported
  notifyQuestionCarouselAnswer: IChatService['notifyQuestionCarouselAnswer'] = unsupported

  @Unsupported
  setYieldRequested: IChatService['setYieldRequested'] = unsupported
  @Unsupported
  removePendingRequest: IChatService['removePendingRequest'] = unsupported
  @Unsupported
  setPendingRequests: IChatService['setPendingRequests'] = unsupported
  syncPendingRequestsFromRemote: IChatService['syncPendingRequestsFromRemote'] = () => {}
  @Unsupported
  processPendingRequests: IChatService['processPendingRequests'] = unsupported
  @Unsupported
  sendPendingRequestImmediately: IChatService['sendPendingRequestImmediately'] = unsupported

  acquireExistingSession: IChatService['acquireExistingSession'] = () => undefined
  acquireOrLoadSession: IChatService['acquireOrLoadSession'] = async () => undefined

  @Unsupported
  loadSessionFromData: IChatService['loadSessionFromData'] = unsupported
  @Unsupported
  setSessionTitle: IChatService['setSessionTitle'] = unsupported
  @Unsupported
  migrateRequests: IChatService['migrateRequests'] = unsupported
  @Unsupported
  getChatModelReferenceDebugInfo: IChatService['getChatModelReferenceDebugInfo'] = unsupported
  getPendingRequestSessionTypes: IChatService['getPendingRequestSessionTypes'] = () => []
}
registerSingleton(IChatService, ChatService, InstantiationType.Delayed)
class ChatMarkdownAnchorService implements IChatMarkdownAnchorService {
  _serviceBrand: undefined
  lastFocusedAnchor: IChatMarkdownAnchorService['lastFocusedAnchor'] = undefined
  register: IChatMarkdownAnchorService['register'] = () => Disposable.None
}
registerSingleton(IChatMarkdownAnchorService, ChatMarkdownAnchorService, InstantiationType.Delayed)
class LanguageModelStatsService implements ILanguageModelStatsService {
  _serviceBrand: undefined
  @Unsupported
  update: ILanguageModelStatsService['update'] = unsupported
}
registerSingleton(ILanguageModelStatsService, LanguageModelStatsService, InstantiationType.Delayed)
class QuickChatService implements IQuickChatService {
  focused: IQuickChatService['focused'] = false
  _serviceBrand: undefined
  onDidClose: IQuickChatService['onDidClose'] = Event.None
  enabled: IQuickChatService['enabled'] = false
  @Unsupported
  toggle: IQuickChatService['toggle'] = unsupported
  @Unsupported
  focus: IQuickChatService['focus'] = unsupported
  @Unsupported
  open: IQuickChatService['open'] = unsupported
  @Unsupported
  close: IQuickChatService['close'] = unsupported
  @Unsupported
  openInChatView: IQuickChatService['openInChatView'] = unsupported
}
registerSingleton(IQuickChatService, QuickChatService, InstantiationType.Delayed)
class QuickChatAgentService implements IChatAgentService {
  _serviceBrand: IChatAgentService['_serviceBrand'] = undefined
  onWillInvokeAgent: IChatAgentService['onWillInvokeAgent'] = Event.None
  hasToolsAgent: IChatAgentService['hasToolsAgent'] = false
  registerChatParticipantDetectionProvider: IChatAgentService['registerChatParticipantDetectionProvider'] =
    () => Disposable.None
  detectAgentOrCommand: IChatAgentService['detectAgentOrCommand'] = async () => undefined
  hasChatParticipantDetectionProviders: IChatAgentService['hasChatParticipantDetectionProviders'] =
    () => false
  getChatTitle: IChatAgentService['getChatTitle'] = async () => undefined
  agentHasDupeName: IChatAgentService['agentHasDupeName'] = () => false
  registerAgentCompletionProvider: IChatAgentService['registerAgentCompletionProvider'] = () =>
    Disposable.None
  getAgentCompletionItems: IChatAgentService['getAgentCompletionItems'] = async () => []
  getAgentByFullyQualifiedId: IChatAgentService['getAgentByFullyQualifiedId'] = () => undefined
  getContributedDefaultAgent: IChatAgentService['getContributedDefaultAgent'] = () => undefined
  registerAgentImplementation: IChatAgentService['registerAgentImplementation'] = () =>
    Disposable.None
  registerDynamicAgent: IChatAgentService['registerDynamicAgent'] = () => Disposable.None
  getActivatedAgents: IChatAgentService['getActivatedAgents'] = () => []
  getAgentsByName: IChatAgentService['getAgentsByName'] = () => []
  getFollowups: IChatAgentService['getFollowups'] = async () => []
  getDefaultAgent: IChatAgentService['getDefaultAgent'] = () => undefined
  @Unsupported
  updateAgent: IChatAgentService['updateAgent'] = unsupported
  onDidChangeAgents: IChatAgentService['onDidChangeAgents'] = Event.None
  registerAgent: IChatAgentService['registerAgent'] = () => Disposable.None
  @Unsupported
  invokeAgent: IChatAgentService['invokeAgent'] = unsupported
  getAgents: IChatAgentService['getAgents'] = () => []
  getAgent: IChatAgentService['getAgent'] = () => undefined

  getChatSummary: IChatAgentService['getChatSummary'] = async () => undefined
  @Unsupported
  setRequestTools: IChatAgentService['setRequestTools'] = unsupported
  @Unsupported
  setYieldRequested: IChatAgentService['setYieldRequested'] = unsupported
}
registerSingleton(IChatAgentService, QuickChatAgentService, InstantiationType.Delayed)
class ChatAgentNameService implements IChatAgentNameService {
  _serviceBrand: undefined
  getAgentNameRestriction: IChatAgentNameService['getAgentNameRestriction'] = (): boolean => {
    return true
  }
}
registerSingleton(IChatAgentNameService, ChatAgentNameService, InstantiationType.Delayed)
class EmbedderTerminalService implements IEmbedderTerminalService {
  _serviceBrand: undefined
  onDidCreateTerminal: IEmbedderTerminalService['onDidCreateTerminal'] = Event.None
  @Unsupported
  createTerminal: IEmbedderTerminalService['createTerminal'] = unsupported
}
registerSingleton(IEmbedderTerminalService, EmbedderTerminalService, InstantiationType.Delayed)
class CustomEditorService implements ICustomEditorService {
  _serviceBrand: undefined
  @Unsupported
  get models(): ICustomEditorService['models'] {
    return unsupported()
  }
  registerCustomEditorCapabilities: ICustomEditorService['registerCustomEditorCapabilities'] = () =>
    Disposable.None
  getCustomEditorCapabilities: ICustomEditorService['getCustomEditorCapabilities'] = () => undefined
}
registerSingleton(ICustomEditorService, CustomEditorService, InstantiationType.Delayed)
class WebviewService implements IWebviewService {
  _serviceBrand: undefined
  activeWebview: IWebview | undefined
  webviews: IWebviewService['webviews'] = []
  onDidChangeActiveWebview: IWebviewService['onDidChangeActiveWebview'] = Event.None
  @Unsupported
  createWebviewElement: IWebviewService['createWebviewElement'] = unsupported
  @Unsupported
  createWebviewOverlay: IWebviewService['createWebviewOverlay'] = unsupported
}
registerSingleton(IWebviewService, WebviewService, InstantiationType.Delayed)
class WebviewViewService implements IWebviewViewService {
  _serviceBrand: undefined
  onNewResolverRegistered: IWebviewViewService['onNewResolverRegistered'] = Event.None
  register: IWebviewViewService['register'] = () => Disposable.None
  resolve: IWebviewViewService['resolve'] = async () => {}
}
registerSingleton(IWebviewViewService, WebviewViewService, InstantiationType.Delayed)
class LocaleService implements ILocaleService {
  _serviceBrand: undefined
  @Unsupported
  setLocale: ILocaleService['setLocale'] = unsupported
  clearLocalePreference: ILocaleService['clearLocalePreference'] = () => {
    return Promise.resolve()
  }
}
registerSingleton(ILocaleService, LocaleService, InstantiationType.Delayed)
class WebviewWorkbenchService implements IWebviewWorkbenchService {
  _serviceBrand: undefined
  onDidChangeActiveWebviewEditor: IWebviewWorkbenchService['onDidChangeActiveWebviewEditor'] =
    Event.None
  @Unsupported
  openWebview: IWebviewWorkbenchService['openWebview'] = unsupported
  @Unsupported
  openRevivedWebview: IWebviewWorkbenchService['openRevivedWebview'] = unsupported
  @Unsupported
  revealWebview: IWebviewWorkbenchService['revealWebview'] = unsupported
  registerResolver: IWebviewWorkbenchService['registerResolver'] = () => Disposable.None
  @Unsupported
  shouldPersist: IWebviewWorkbenchService['shouldPersist'] = unsupported
  @Unsupported
  resolveWebview: IWebviewWorkbenchService['resolveWebview'] = unsupported
}
registerSingleton(IWebviewWorkbenchService, WebviewWorkbenchService, InstantiationType.Delayed)
class RemoteAuthorityResolverService implements IRemoteAuthorityResolverService {
  _serviceBrand: undefined
  onDidChangeConnectionData: IRemoteAuthorityResolverService['onDidChangeConnectionData'] =
    Event.None
  @Unsupported
  resolveAuthority: IRemoteAuthorityResolverService['resolveAuthority'] = unsupported
  @Unsupported
  getConnectionData: IRemoteAuthorityResolverService['getConnectionData'] = unsupported
  @Unsupported
  getCanonicalURI: IRemoteAuthorityResolverService['getCanonicalURI'] = unsupported
  @Unsupported
  _clearResolvedAuthority: IRemoteAuthorityResolverService['_clearResolvedAuthority'] = unsupported
  @Unsupported
  _setResolvedAuthority: IRemoteAuthorityResolverService['_setResolvedAuthority'] = unsupported
  @Unsupported
  _setResolvedAuthorityError: IRemoteAuthorityResolverService['_setResolvedAuthorityError'] =
    unsupported
  @Unsupported
  _setAuthorityConnectionToken: IRemoteAuthorityResolverService['_setAuthorityConnectionToken'] =
    unsupported
  @Unsupported
  _setCanonicalURIProvider: IRemoteAuthorityResolverService['_setCanonicalURIProvider'] =
    unsupported
}
registerSingleton(
  IRemoteAuthorityResolverService,
  RemoteAuthorityResolverService,
  InstantiationType.Delayed
)
class ExternalUriOpenerService implements IExternalUriOpenerService {
  _serviceBrand: undefined
  registerExternalOpenerProvider: IExternalUriOpenerService['registerExternalOpenerProvider'] =
    () => Disposable.None
  getOpener: IExternalUriOpenerService['getOpener'] = async () => undefined
  getLinkHandlers: IExternalUriOpenerService['getLinkHandlers'] = async () => []
}
registerSingleton(IExternalUriOpenerService, ExternalUriOpenerService, InstantiationType.Delayed)
class AccessibleViewService implements IAccessibleViewService {
  _serviceBrand: undefined
  @Unsupported
  configureKeybindings: IAccessibleViewService['configureKeybindings'] = unsupported
  @Unsupported
  openHelpLink: IAccessibleViewService['openHelpLink'] = unsupported
  @Unsupported
  navigateToCodeBlock: IAccessibleViewService['navigateToCodeBlock'] = unsupported
  getCodeBlockContext: IAccessibleViewService['getCodeBlockContext'] = () => undefined
  @Unsupported
  showLastProvider: IAccessibleViewService['showLastProvider'] = unsupported
  @Unsupported
  showAccessibleViewHelp: IAccessibleViewService['showAccessibleViewHelp'] = unsupported
  @Unsupported
  goToSymbol: IAccessibleViewService['goToSymbol'] = unsupported
  @Unsupported
  disableHint: IAccessibleViewService['disableHint'] = unsupported
  @Unsupported
  next: IAccessibleViewService['next'] = unsupported
  @Unsupported
  previous: IAccessibleViewService['previous'] = unsupported
  @Unsupported
  getOpenAriaHint: IAccessibleViewService['getOpenAriaHint'] = unsupported
  @Unsupported
  show: IAccessibleViewService['show'] = unsupported
  @Unsupported
  getPosition: IAccessibleViewService['getPosition'] = unsupported
  @Unsupported
  setPosition: IAccessibleViewService['setPosition'] = unsupported
  @Unsupported
  getLastPosition: IAccessibleViewService['getLastPosition'] = unsupported
}
registerSingleton(IAccessibleViewService, AccessibleViewService, InstantiationType.Delayed)
class AccessibleViewInformationService implements IAccessibleViewInformationService {
  _serviceBrand: undefined
  hasShownAccessibleView: IAccessibleViewInformationService['hasShownAccessibleView'] = () => false
}
registerSingleton(
  IAccessibleViewInformationService,
  AccessibleViewInformationService,
  InstantiationType.Delayed
)
class WorkbenchExtensionManagementService implements IWorkbenchExtensionManagementService {
  preferPreReleases: IWorkbenchExtensionManagementService['preferPreReleases'] = false
  _serviceBrand: undefined
  onProfileAwareDidInstallExtensions: IWorkbenchExtensionManagementService['onProfileAwareDidInstallExtensions'] =
    Event.None
  onProfileAwareDidUninstallExtension: IWorkbenchExtensionManagementService['onProfileAwareDidUninstallExtension'] =
    Event.None
  onProfileAwareDidUpdateExtensionMetadata: IWorkbenchExtensionManagementService['onProfileAwareDidUpdateExtensionMetadata'] =
    Event.None
  @Unsupported
  toggleApplicationScope: IWorkbenchExtensionManagementService['toggleApplicationScope'] =
    unsupported
  @Unsupported
  uninstallExtensions: IWorkbenchExtensionManagementService['uninstallExtensions'] = unsupported
  @Unsupported
  resetPinnedStateForAllUserExtensions: IWorkbenchExtensionManagementService['resetPinnedStateForAllUserExtensions'] =
    unsupported
  getInstalledWorkspaceExtensionLocations: IWorkbenchExtensionManagementService['getInstalledWorkspaceExtensionLocations'] =
    () => []
  onDidEnableExtensions: IWorkbenchExtensionManagementService['onDidEnableExtensions'] = Event.None
  getExtensions: IWorkbenchExtensionManagementService['getExtensions'] = async () => []
  getInstalledWorkspaceExtensions: IWorkbenchExtensionManagementService['getInstalledWorkspaceExtensions'] =
    async () => []
  @Unsupported
  installResourceExtension: IWorkbenchExtensionManagementService['installResourceExtension'] =
    unsupported
  onInstallExtension: IWorkbenchExtensionManagementService['onInstallExtension'] = Event.None
  onDidInstallExtensions: IWorkbenchExtensionManagementService['onDidInstallExtensions'] =
    Event.None
  onUninstallExtension: IWorkbenchExtensionManagementService['onUninstallExtension'] = Event.None
  onDidUninstallExtension: IWorkbenchExtensionManagementService['onDidUninstallExtension'] =
    Event.None
  onDidChangeProfile: IWorkbenchExtensionManagementService['onDidChangeProfile'] = Event.None
  @Unsupported
  installVSIX: IWorkbenchExtensionManagementService['installVSIX'] = unsupported
  @Unsupported
  installFromLocation: IWorkbenchExtensionManagementService['installFromLocation'] = unsupported
  @Unsupported
  updateFromGallery: IWorkbenchExtensionManagementService['updateFromGallery'] = unsupported
  onDidUpdateExtensionMetadata: IWorkbenchExtensionManagementService['onDidUpdateExtensionMetadata'] =
    Event.None
  @Unsupported
  zip: IWorkbenchExtensionManagementService['zip'] = unsupported
  @Unsupported
  getManifest: IWorkbenchExtensionManagementService['getManifest'] = unsupported
  @Unsupported
  install: IWorkbenchExtensionManagementService['install'] = unsupported
  @Unsupported
  canInstall: IWorkbenchExtensionManagementService['canInstall'] = unsupported
  @Unsupported
  installFromGallery: IWorkbenchExtensionManagementService['installFromGallery'] = unsupported
  @Unsupported
  installGalleryExtensions: IWorkbenchExtensionManagementService['installGalleryExtensions'] =
    unsupported
  @Unsupported
  installExtensionsFromProfile: IWorkbenchExtensionManagementService['installExtensionsFromProfile'] =
    unsupported
  @Unsupported
  uninstall: IWorkbenchExtensionManagementService['uninstall'] = unsupported
  getInstalled: IWorkbenchExtensionManagementService['getInstalled'] = async () => []
  @Unsupported
  getExtensionsControlManifest: IWorkbenchExtensionManagementService['getExtensionsControlManifest'] =
    unsupported
  @Unsupported
  copyExtensions: IWorkbenchExtensionManagementService['copyExtensions'] = unsupported
  @Unsupported
  updateMetadata: IWorkbenchExtensionManagementService['updateMetadata'] = unsupported
  @Unsupported
  download: IWorkbenchExtensionManagementService['download'] = unsupported
  registerParticipant: IWorkbenchExtensionManagementService['registerParticipant'] = () => {}
  @Unsupported
  getTargetPlatform: IWorkbenchExtensionManagementService['getTargetPlatform'] = unsupported
  @Unsupported
  cleanUp: IWorkbenchExtensionManagementService['cleanUp'] = unsupported
  getInstallableServers: IWorkbenchExtensionManagementService['getInstallableServers'] =
    async () => []
  isPublisherTrusted: IWorkbenchExtensionManagementService['isPublisherTrusted'] = () => false
  getTrustedPublishers: IWorkbenchExtensionManagementService['getTrustedPublishers'] = () => []
  @Unsupported
  requestPublisherTrust: IWorkbenchExtensionManagementService['requestPublisherTrust'] = unsupported
  @Unsupported
  trustPublishers: IWorkbenchExtensionManagementService['trustPublishers'] = unsupported
  @Unsupported
  untrustPublishers: IWorkbenchExtensionManagementService['untrustPublishers'] = unsupported
}
registerSingleton(
  IWorkbenchExtensionManagementService,
  WorkbenchExtensionManagementService,
  InstantiationType.Delayed
)
class ExtensionManifestPropertiesService implements IExtensionManifestPropertiesService {
  isEligibleForSessionsWindowAutoEnablement: IExtensionManifestPropertiesService['isEligibleForSessionsWindowAutoEnablement'] =
    () => false
  _serviceBrand: undefined
  @Unsupported
  prefersExecuteOnUI: IExtensionManifestPropertiesService['prefersExecuteOnUI'] = unsupported
  @Unsupported
  prefersExecuteOnWorkspace: IExtensionManifestPropertiesService['prefersExecuteOnWorkspace'] =
    unsupported
  @Unsupported
  prefersExecuteOnWeb: IExtensionManifestPropertiesService['prefersExecuteOnWeb'] = unsupported
  @Unsupported
  canExecuteOnUI: IExtensionManifestPropertiesService['canExecuteOnUI'] = unsupported
  @Unsupported
  canExecuteOnWorkspace: IExtensionManifestPropertiesService['canExecuteOnWorkspace'] = unsupported
  @Unsupported
  canExecuteOnWeb: IExtensionManifestPropertiesService['canExecuteOnWeb'] = unsupported
  @Unsupported
  canExecuteOnSessionsWindow: IExtensionManifestPropertiesService['canExecuteOnSessionsWindow'] =
    unsupported
  canAutoEnableOnSessionsWindow: IExtensionManifestPropertiesService['canAutoEnableOnSessionsWindow'] =
    () => false
  shouldAutoEnableOnSessionsWindow: IExtensionManifestPropertiesService['shouldAutoEnableOnSessionsWindow'] =
    () => false
  @Unsupported
  getExtensionKind: IExtensionManifestPropertiesService['getExtensionKind'] = unsupported
  @Unsupported
  getUserConfiguredExtensionKind: IExtensionManifestPropertiesService['getUserConfiguredExtensionKind'] =
    unsupported
  @Unsupported
  getExtensionUntrustedWorkspaceSupportType: IExtensionManifestPropertiesService['getExtensionUntrustedWorkspaceSupportType'] =
    unsupported
  @Unsupported
  getExtensionVirtualWorkspaceSupportType: IExtensionManifestPropertiesService['getExtensionVirtualWorkspaceSupportType'] =
    unsupported
}
registerSingleton(
  IExtensionManifestPropertiesService,
  ExtensionManifestPropertiesService,
  InstantiationType.Delayed
)
class WorkspaceTrustEnablementService implements IWorkspaceTrustEnablementService {
  _serviceBrand: undefined
  isWorkspaceTrustEnabled: IWorkspaceTrustEnablementService['isWorkspaceTrustEnabled'] =
    (): boolean => {
      return false
    }
}
registerSingleton(
  IWorkspaceTrustEnablementService,
  WorkspaceTrustEnablementService,
  InstantiationType.Delayed
)
class RemoteExtensionsScannerService implements IRemoteExtensionsScannerService {
  _serviceBrand: undefined
  @Unsupported
  whenExtensionsReady: IRemoteExtensionsScannerService['whenExtensionsReady'] = unsupported
  scanExtensions: IRemoteExtensionsScannerService['scanExtensions'] = async (): Promise<
    Readonly<IRelaxedExtensionDescription>[]
  > => {
    return []
  }
}
registerSingleton(
  IRemoteExtensionsScannerService,
  RemoteExtensionsScannerService,
  InstantiationType.Delayed
)
class URLService implements IURLService {
  _serviceBrand: undefined
  @Unsupported
  create: IURLService['create'] = unsupported
  open: IURLService['open'] = async () => false
  registerHandler: IURLService['registerHandler'] = () => Disposable.None
}
registerSingleton(IURLService, URLService, InstantiationType.Delayed)
class RemoteSocketFactoryService implements IRemoteSocketFactoryService {
  _serviceBrand: undefined
  register: IRemoteSocketFactoryService['register'] = () => Disposable.None
  @Unsupported
  connect: IRemoteSocketFactoryService['connect'] = unsupported
}
registerSingleton(
  IRemoteSocketFactoryService,
  RemoteSocketFactoryService,
  InstantiationType.Delayed
)
class QuickDiffService implements IQuickDiffService {
  _serviceBrand: undefined
  onDidChangeQuickDiffProviders: IQuickDiffService['onDidChangeQuickDiffProviders'] = Event.None
  providers: IQuickDiffService['providers'] = []
  isQuickDiffProviderVisible: IQuickDiffService['isQuickDiffProviderVisible'] = () => false
  @Unsupported
  addQuickDiffProvider: IQuickDiffService['addQuickDiffProvider'] = unsupported
  @Unsupported
  toggleQuickDiffProviderVisibility: IQuickDiffService['toggleQuickDiffProviderVisibility'] =
    unsupported
  @Unsupported
  getQuickDiffs: IQuickDiffService['getQuickDiffs'] = unsupported
}
registerSingleton(IQuickDiffService, QuickDiffService, InstantiationType.Delayed)
class SCMService implements ISCMService {
  _serviceBrand: undefined
  onDidAddRepository: ISCMService['onDidAddRepository'] = Event.None
  onDidRemoveRepository: ISCMService['onDidRemoveRepository'] = Event.None
  repositories: ISCMService['repositories'] = []
  repositoryCount: ISCMService['repositoryCount'] = 0
  @Unsupported
  registerSCMProvider: ISCMService['registerSCMProvider'] = unsupported
  @Unsupported
  getRepository: ISCMService['getRepository'] = unsupported
}
registerSingleton(ISCMService, SCMService, InstantiationType.Delayed)
class DownloadService implements IDownloadService {
  _serviceBrand: undefined
  @Unsupported
  download: IDownloadService['download'] = unsupported
}
registerSingleton(IDownloadService, DownloadService, InstantiationType.Delayed)
class ExtensionUrlHandler implements IExtensionUrlHandler {
  _serviceBrand: undefined
  registerExtensionHandler: IExtensionUrlHandler['registerExtensionHandler'] = () => {}
  unregisterExtensionHandler: IExtensionUrlHandler['unregisterExtensionHandler'] = () => {}
}
registerSingleton(IExtensionUrlHandler, ExtensionUrlHandler, InstantiationType.Delayed)
class CommentService implements ICommentService {
  _serviceBrand: undefined
  lastActiveCommentcontroller: ICommentService['lastActiveCommentcontroller'] = undefined
  onResourceHasCommentingRanges: ICommentService['onResourceHasCommentingRanges'] = Event.None
  @Unsupported
  get commentsModel(): ICommentService['commentsModel'] {
    return unsupported()
  }
  resourceHasCommentingRanges: ICommentService['resourceHasCommentingRanges'] = () => false
  onDidChangeActiveEditingCommentThread: ICommentService['onDidChangeActiveEditingCommentThread'] =
    Event.None
  @Unsupported
  setActiveEditingCommentThread: ICommentService['setActiveEditingCommentThread'] = unsupported
  @Unsupported
  setActiveCommentAndThread: ICommentService['setActiveCommentAndThread'] = unsupported
  onDidSetResourceCommentInfos: ICommentService['onDidSetResourceCommentInfos'] = Event.None
  onDidSetAllCommentThreads: ICommentService['onDidSetAllCommentThreads'] = Event.None
  onDidUpdateCommentThreads: ICommentService['onDidUpdateCommentThreads'] = Event.None
  onDidUpdateNotebookCommentThreads: ICommentService['onDidUpdateNotebookCommentThreads'] =
    Event.None
  onDidChangeCurrentCommentThread: ICommentService['onDidChangeCurrentCommentThread'] = Event.None
  onDidUpdateCommentingRanges: ICommentService['onDidUpdateCommentingRanges'] = Event.None
  onDidChangeActiveCommentingRange: ICommentService['onDidChangeActiveCommentingRange'] = Event.None
  onDidSetDataProvider: ICommentService['onDidSetDataProvider'] = Event.None
  onDidDeleteDataProvider: ICommentService['onDidDeleteDataProvider'] = Event.None
  onDidChangeCommentingEnabled: ICommentService['onDidChangeCommentingEnabled'] = Event.None
  isCommentingEnabled: ICommentService['isCommentingEnabled'] = false
  @Unsupported
  setDocumentComments: ICommentService['setDocumentComments'] = unsupported
  @Unsupported
  setWorkspaceComments: ICommentService['setWorkspaceComments'] = unsupported
  @Unsupported
  removeWorkspaceComments: ICommentService['removeWorkspaceComments'] = unsupported
  registerCommentController: ICommentService['registerCommentController'] = () => {}
  unregisterCommentController: ICommentService['unregisterCommentController'] = () => {}
  @Unsupported
  getCommentController: ICommentService['getCommentController'] = unsupported
  @Unsupported
  createCommentThreadTemplate: ICommentService['createCommentThreadTemplate'] = unsupported
  @Unsupported
  updateCommentThreadTemplate: ICommentService['updateCommentThreadTemplate'] = unsupported
  @Unsupported
  getCommentMenus: ICommentService['getCommentMenus'] = unsupported
  @Unsupported
  updateComments: ICommentService['updateComments'] = unsupported
  @Unsupported
  updateNotebookComments: ICommentService['updateNotebookComments'] = unsupported
  @Unsupported
  disposeCommentThread: ICommentService['disposeCommentThread'] = unsupported
  getDocumentComments: ICommentService['getDocumentComments'] = async () => []
  getNotebookComments: ICommentService['getNotebookComments'] = async () => []
  @Unsupported
  updateCommentingRanges: ICommentService['updateCommentingRanges'] = unsupported
  @Unsupported
  hasReactionHandler: ICommentService['hasReactionHandler'] = unsupported
  @Unsupported
  toggleReaction: ICommentService['toggleReaction'] = unsupported
  @Unsupported
  setCurrentCommentThread: ICommentService['setCurrentCommentThread'] = unsupported
  @Unsupported
  enableCommenting: ICommentService['enableCommenting'] = unsupported
  registerContinueOnCommentProvider: ICommentService['registerContinueOnCommentProvider'] = () =>
    Disposable.None
  @Unsupported
  removeContinueOnComment: ICommentService['removeContinueOnComment'] = unsupported
}
registerSingleton(ICommentService, CommentService, InstantiationType.Delayed)
class AgentEditorCommentsBridge implements IAgentEditorCommentsBridge {
  _serviceBrand: undefined
  onDidChangeComments: IAgentEditorCommentsBridge['onDidChangeComments'] = Event.None
  onDidRevealComment: IAgentEditorCommentsBridge['onDidRevealComment'] = Event.None
  acceptsComments: IAgentEditorCommentsBridge['acceptsComments'] = () => false
  getComments: IAgentEditorCommentsBridge['getComments'] = () => []
  getCommentIds: IAgentEditorCommentsBridge['getCommentIds'] = () => []
  addComment: IAgentEditorCommentsBridge['addComment'] = () => {}
  deleteComment: IAgentEditorCommentsBridge['deleteComment'] = () => {}
  revealComment: IAgentEditorCommentsBridge['revealComment'] = () => {}
  registerProvider: IAgentEditorCommentsBridge['registerProvider'] = () => Disposable.None
}

registerSingleton(IAgentEditorCommentsBridge, AgentEditorCommentsBridge, InstantiationType.Delayed)
class NotebookCellStatusBarService implements INotebookCellStatusBarService {
  _serviceBrand: undefined
  onDidChangeProviders: INotebookCellStatusBarService['onDidChangeProviders'] = Event.None
  onDidChangeItems: INotebookCellStatusBarService['onDidChangeItems'] = Event.None
  registerCellStatusBarItemProvider: INotebookCellStatusBarService['registerCellStatusBarItemProvider'] =
    () => Disposable.None
  @Unsupported
  getStatusBarItemsForCell: INotebookCellStatusBarService['getStatusBarItemsForCell'] = unsupported
}
registerSingleton(
  INotebookCellStatusBarService,
  NotebookCellStatusBarService,
  InstantiationType.Delayed
)
class NotebookKernelService implements INotebookKernelService {
  _serviceBrand: undefined
  onDidNotebookVariablesUpdate: INotebookKernelService['onDidNotebookVariablesUpdate'] = Event.None
  @Unsupported
  notifyVariablesChange: INotebookKernelService['notifyVariablesChange'] = unsupported
  onDidAddKernel: INotebookKernelService['onDidAddKernel'] = Event.None
  onDidRemoveKernel: INotebookKernelService['onDidRemoveKernel'] = Event.None
  onDidChangeSelectedNotebooks: INotebookKernelService['onDidChangeSelectedNotebooks'] = Event.None
  onDidChangeNotebookAffinity: INotebookKernelService['onDidChangeNotebookAffinity'] = Event.None
  registerKernel: INotebookKernelService['registerKernel'] = () => Disposable.None
  @Unsupported
  getMatchingKernel: INotebookKernelService['getMatchingKernel'] = unsupported
  @Unsupported
  getSelectedOrSuggestedKernel: INotebookKernelService['getSelectedOrSuggestedKernel'] = unsupported
  @Unsupported
  selectKernelForNotebook: INotebookKernelService['selectKernelForNotebook'] = unsupported
  @Unsupported
  preselectKernelForNotebook: INotebookKernelService['preselectKernelForNotebook'] = unsupported
  @Unsupported
  updateKernelNotebookAffinity: INotebookKernelService['updateKernelNotebookAffinity'] = unsupported
  onDidChangeKernelDetectionTasks: INotebookKernelService['onDidChangeKernelDetectionTasks'] =
    Event.None
  registerNotebookKernelDetectionTask: INotebookKernelService['registerNotebookKernelDetectionTask'] =
    () => Disposable.None
  @Unsupported
  getKernelDetectionTasks: INotebookKernelService['getKernelDetectionTasks'] = unsupported
  onDidChangeSourceActions: INotebookKernelService['onDidChangeSourceActions'] = Event.None
  @Unsupported
  getSourceActions: INotebookKernelService['getSourceActions'] = unsupported
  @Unsupported
  getRunningSourceActions: INotebookKernelService['getRunningSourceActions'] = unsupported
  registerKernelSourceActionProvider: INotebookKernelService['registerKernelSourceActionProvider'] =
    () => Disposable.None
  @Unsupported
  getKernelSourceActions2: INotebookKernelService['getKernelSourceActions2'] = unsupported
}
registerSingleton(INotebookKernelService, NotebookKernelService, InstantiationType.Delayed)
class NotebookRendererMessagingService implements INotebookRendererMessagingService {
  _serviceBrand: undefined
  onShouldPostMessage: INotebookRendererMessagingService['onShouldPostMessage'] = Event.None
  @Unsupported
  prepare: INotebookRendererMessagingService['prepare'] = unsupported
  @Unsupported
  getScoped: INotebookRendererMessagingService['getScoped'] = unsupported
  @Unsupported
  receiveMessage: INotebookRendererMessagingService['receiveMessage'] = unsupported
}
registerSingleton(
  INotebookRendererMessagingService,
  NotebookRendererMessagingService,
  InstantiationType.Delayed
)
class InteractiveHistoryService implements IInteractiveHistoryService {
  _serviceBrand: undefined
  matchesCurrent: IInteractiveHistoryService['matchesCurrent'] = () => false
  @Unsupported
  addToHistory: IInteractiveHistoryService['addToHistory'] = unsupported
  @Unsupported
  getPreviousValue: IInteractiveHistoryService['getPreviousValue'] = unsupported
  @Unsupported
  getNextValue: IInteractiveHistoryService['getNextValue'] = unsupported
  @Unsupported
  replaceLast: IInteractiveHistoryService['replaceLast'] = unsupported
  @Unsupported
  clearHistory: IInteractiveHistoryService['clearHistory'] = unsupported
  @Unsupported
  has: IInteractiveHistoryService['has'] = unsupported
}
registerSingleton(IInteractiveHistoryService, InteractiveHistoryService, InstantiationType.Delayed)
class InteractiveDocumentService implements IInteractiveDocumentService {
  _serviceBrand: undefined
  onWillAddInteractiveDocument: IInteractiveDocumentService['onWillAddInteractiveDocument'] =
    Event.None
  onWillRemoveInteractiveDocument: IInteractiveDocumentService['onWillRemoveInteractiveDocument'] =
    Event.None
  @Unsupported
  willCreateInteractiveDocument: IInteractiveDocumentService['willCreateInteractiveDocument'] =
    unsupported
  @Unsupported
  willRemoveInteractiveDocument: IInteractiveDocumentService['willRemoveInteractiveDocument'] =
    unsupported
}
registerSingleton(
  IInteractiveDocumentService,
  InteractiveDocumentService,
  InstantiationType.Delayed
)
class ActiveLanguagePackService implements IActiveLanguagePackService {
  readonly _serviceBrand: undefined
  getExtensionIdProvidingCurrentLocale: IActiveLanguagePackService['getExtensionIdProvidingCurrentLocale'] =
    async (): Promise<string | undefined> => {
      return getExtensionIdProvidingCurrentLocale()
    }
}
registerSingleton(IActiveLanguagePackService, ActiveLanguagePackService, InstantiationType.Eager)
class RemoteUserDataProfilesService implements IRemoteUserDataProfilesService {
  _serviceBrand: undefined
  getRemoteProfiles: IRemoteUserDataProfilesService['getRemoteProfiles'] = async () => []
  @Unsupported
  getRemoteProfile: IRemoteUserDataProfilesService['getRemoteProfile'] = unsupported
}
registerSingleton(
  IRemoteUserDataProfilesService,
  RemoteUserDataProfilesService,
  InstantiationType.Eager
)
class ExtensionBisectService implements IExtensionBisectService {
  _serviceBrand: undefined
  isDisabledByBisect: IExtensionBisectService['isDisabledByBisect'] = () => false
  isActive: IExtensionBisectService['isActive'] = false
  disabledCount: IExtensionBisectService['disabledCount'] = 0
  @Unsupported
  start: IExtensionBisectService['start'] = unsupported
  @Unsupported
  next: IExtensionBisectService['next'] = unsupported
  @Unsupported
  reset: IExtensionBisectService['reset'] = unsupported
}
registerSingleton(IExtensionBisectService, ExtensionBisectService, InstantiationType.Eager)
class UserDataSyncAccountService implements IUserDataSyncAccountService {
  _serviceBrand: undefined
  readonly onTokenFailed: IUserDataSyncAccountService['onTokenFailed'] = Event.None
  readonly account: IUserDataSyncAccountService['account'] = undefined
  readonly onDidChangeAccount: IUserDataSyncAccountService['onDidChangeAccount'] = Event.None
  updateAccount: IUserDataSyncAccountService['updateAccount'] = (): Promise<void> => {
    return Promise.resolve()
  }
}
registerSingleton(IUserDataSyncAccountService, UserDataSyncAccountService, InstantiationType.Eager)
class ChatWidgetService implements IChatWidgetService {
  registerWidgetRevealer: IChatWidgetService['registerWidgetRevealer'] = () => Disposable.None
  revealChatView: IChatWidgetService['revealChatView'] = async () => undefined
  _serviceBrand: undefined
  getWidgetsByLocations: IChatWidgetService['getWidgetsByLocations'] = () => []
  onDidAddWidget: IChatWidgetService['onDidAddWidget'] = Event.None
  onDidRemoveWidget: IChatWidgetService['onDidRemoveWidget'] = Event.None
  onDidChangeWidgetVisibility: IChatWidgetService['onDidChangeWidgetVisibility'] = Event.None
  onDidBackgroundSession: IChatWidgetService['onDidBackgroundSession'] = Event.None
  getAllWidgets: IChatWidgetService['getAllWidgets'] = () => []
  lastFocusedWidget: IChatWidgetService['lastFocusedWidget'] = undefined
  @Unsupported
  getWidgetByInputUri: IChatWidgetService['getWidgetByInputUri'] = unsupported
  getWidgetBySessionResource: IChatWidgetService['getWidgetByInputUri'] = () => undefined
  @Unsupported
  reveal: IChatWidgetService['reveal'] = unsupported
  @Unsupported
  revealWidget: IChatWidgetService['revealWidget'] = unsupported
  @Unsupported
  openSession: IChatWidgetService['openSession'] = unsupported
  register: IChatWidgetService['register'] = () => Disposable.None
  onDidChangeFocusedWidget: IChatWidgetService['onDidChangeFocusedWidget'] = Event.None
  onDidChangeFocusedSession: IChatWidgetService['onDidChangeFocusedSession'] = Event.None
}
registerSingleton(IChatWidgetService, ChatWidgetService, InstantiationType.Delayed)
class RemoteExplorerService implements IRemoteExplorerService {
  onDidChangeHelpInformation: IRemoteExplorerService['onDidChangeHelpInformation'] = Event.None
  @Unsupported
  get helpInformation(): IRemoteExplorerService['helpInformation'] {
    return unsupported()
  }
  _serviceBrand: undefined
  onDidChangeTargetType: IRemoteExplorerService['onDidChangeTargetType'] = Event.None
  targetType: IRemoteExplorerService['targetType'] = []
  @Unsupported
  get tunnelModel(): IRemoteExplorerService['tunnelModel'] {
    return unsupported()
  }
  onDidChangeEditable: IRemoteExplorerService['onDidChangeEditable'] = Event.None
  @Unsupported
  setEditable: IRemoteExplorerService['setEditable'] = unsupported
  @Unsupported
  getEditableData: IRemoteExplorerService['getEditableData'] = unsupported
  @Unsupported
  forward: IRemoteExplorerService['forward'] = unsupported
  @Unsupported
  close: IRemoteExplorerService['close'] = unsupported
  @Unsupported
  setTunnelInformation: IRemoteExplorerService['setTunnelInformation'] = unsupported
  @Unsupported
  setCandidateFilter: IRemoteExplorerService['setCandidateFilter'] = unsupported
  @Unsupported
  onFoundNewCandidates: IRemoteExplorerService['onFoundNewCandidates'] = unsupported
  @Unsupported
  restore: IRemoteExplorerService['restore'] = unsupported
  @Unsupported
  enablePortsFeatures: IRemoteExplorerService['enablePortsFeatures'] = unsupported
  onEnabledPortsFeatures: IRemoteExplorerService['onEnabledPortsFeatures'] = Event.None
  portsFeaturesEnabled: IRemoteExplorerService['portsFeaturesEnabled'] = PortsEnablement.Disabled
  namedProcesses: IRemoteExplorerService['namedProcesses'] = new Map()
}
registerSingleton(IRemoteExplorerService, RemoteExplorerService, InstantiationType.Delayed)
class AuthenticationService implements IAuthenticationService {
  _serviceBrand: undefined
  getAccounts: IAuthenticationService['getAccounts'] = async () => []
  onDidRegisterAuthenticationProvider: IAuthenticationService['onDidRegisterAuthenticationProvider'] =
    Event.None
  onDidUnregisterAuthenticationProvider: IAuthenticationService['onDidUnregisterAuthenticationProvider'] =
    Event.None
  onDidChangeSessions: IAuthenticationService['onDidChangeSessions'] = Event.None
  onDidChangeDeclaredProviders: IAuthenticationService['onDidChangeDeclaredProviders'] = Event.None
  declaredProviders: IAuthenticationService['declaredProviders'] = []
  registerDeclaredAuthenticationProvider: IAuthenticationService['registerDeclaredAuthenticationProvider'] =
    () => {}
  unregisterDeclaredAuthenticationProvider: IAuthenticationService['unregisterDeclaredAuthenticationProvider'] =
    () => {}
  isAuthenticationProviderRegistered: IAuthenticationService['isAuthenticationProviderRegistered'] =
    () => false
  registerAuthenticationProvider: IAuthenticationService['registerAuthenticationProvider'] =
    () => {}
  unregisterAuthenticationProvider: IAuthenticationService['unregisterAuthenticationProvider'] =
    () => {}
  getProviderIds: IAuthenticationService['getProviderIds'] = () => []
  @Unsupported
  getProvider: IAuthenticationService['getProvider'] = unsupported
  getSessions: IAuthenticationService['getSessions'] = async () => []
  @Unsupported
  createSession: IAuthenticationService['createSession'] = unsupported
  @Unsupported
  removeSession: IAuthenticationService['removeSession'] = unsupported
  getOrActivateProviderIdForServer: IAuthenticationService['getOrActivateProviderIdForServer'] =
    async () => undefined
  registerAuthenticationProviderHostDelegate: IAuthenticationService['registerAuthenticationProviderHostDelegate'] =
    () => Disposable.None
  createDynamicAuthenticationProvider: IAuthenticationService['createDynamicAuthenticationProvider'] =
    async () => undefined
  createOrGetXaaProvider: IAuthenticationService['createOrGetXaaProvider'] = async () => undefined

  isDynamicAuthenticationProvider: IAuthenticationService['isDynamicAuthenticationProvider'] = () =>
    false
}
registerSingleton(IAuthenticationService, AuthenticationService, InstantiationType.Delayed)
class AuthenticationAccessService implements IAuthenticationAccessService {
  _serviceBrand: undefined
  onDidChangeExtensionSessionAccess: IAuthenticationAccessService['onDidChangeExtensionSessionAccess'] =
    Event.None
  isAccessAllowed: IAuthenticationAccessService['isAccessAllowed'] = () => false
  readAllowedExtensions: IAuthenticationAccessService['readAllowedExtensions'] = () => []
  @Unsupported
  updateAllowedExtensions: IAuthenticationAccessService['updateAllowedExtensions'] = unsupported
  @Unsupported
  removeAllowedExtensions: IAuthenticationAccessService['removeAllowedExtensions'] = unsupported
}
registerSingleton(
  IAuthenticationAccessService,
  AuthenticationAccessService,
  InstantiationType.Delayed
)
class AuthenticationExtensionsService implements IAuthenticationExtensionsService {
  _serviceBrand: undefined
  onDidChangeAccountPreference: IAuthenticationExtensionsService['onDidChangeAccountPreference'] =
    Event.None
  getAccountPreference: IAuthenticationExtensionsService['getAccountPreference'] = () => undefined
  @Unsupported
  updateAccountPreference: IAuthenticationExtensionsService['updateAccountPreference'] = unsupported
  @Unsupported
  removeAccountPreference: IAuthenticationExtensionsService['removeAccountPreference'] = unsupported
  @Unsupported
  updateSessionPreference: IAuthenticationExtensionsService['updateSessionPreference'] = unsupported
  getSessionPreference: IAuthenticationExtensionsService['getSessionPreference'] = () => undefined
  @Unsupported
  removeSessionPreference: IAuthenticationExtensionsService['removeSessionPreference'] = unsupported
  @Unsupported
  selectSession: IAuthenticationExtensionsService['selectSession'] = unsupported
  @Unsupported
  requestSessionAccess: IAuthenticationExtensionsService['requestSessionAccess'] = unsupported
  @Unsupported
  requestNewSession: IAuthenticationExtensionsService['requestNewSession'] = unsupported

  @Unsupported
  updateNewSessionRequests: IAuthenticationExtensionsService['updateNewSessionRequests'] =
    unsupported
}
registerSingleton(
  IAuthenticationExtensionsService,
  AuthenticationExtensionsService,
  InstantiationType.Delayed
)
class AuthenticationUsageService implements IAuthenticationUsageService {
  _serviceBrand: undefined
  @Unsupported
  initializeExtensionUsageCache: IAuthenticationUsageService['initializeExtensionUsageCache'] =
    unsupported
  extensionUsesAuth: IAuthenticationUsageService['extensionUsesAuth'] = async () => false
  @Unsupported
  readAccountUsages: IAuthenticationUsageService['readAccountUsages'] = unsupported
  @Unsupported
  removeAccountUsage: IAuthenticationUsageService['removeAccountUsage'] = unsupported
  @Unsupported
  addAccountUsage: IAuthenticationUsageService['addAccountUsage'] = unsupported
}
registerSingleton(
  IAuthenticationUsageService,
  AuthenticationUsageService,
  InstantiationType.Delayed
)
class TimelineService implements ITimelineService {
  _serviceBrand: undefined
  onDidChangeProviders: ITimelineService['onDidChangeProviders'] = Event.None
  onDidChangeTimeline: ITimelineService['onDidChangeTimeline'] = Event.None
  onDidChangeUri: ITimelineService['onDidChangeUri'] = Event.None
  onDidChangeEditable: ITimelineService['onDidChangeEditable'] = Event.None
  editable: ITimelineService['editable'] = undefined
  registerTimelineProvider: ITimelineService['registerTimelineProvider'] = () => Disposable.None
  unregisterTimelineProvider: ITimelineService['unregisterTimelineProvider'] = () => {}
  registerWorkspaceTimelineProvider: ITimelineService['registerWorkspaceTimelineProvider'] = () =>
    Disposable.None
  unregisterWorkspaceTimelineProvider: ITimelineService['unregisterWorkspaceTimelineProvider'] =
    () => {}
  getSources: ITimelineService['getSources'] = () => []
  hasWorkspaceProviders: ITimelineService['hasWorkspaceProviders'] = () => false
  @Unsupported
  getTimeline: ITimelineService['getTimeline'] = unsupported
  @Unsupported
  setUri: ITimelineService['setUri'] = unsupported
  @Unsupported
  setEditable: ITimelineService['setEditable'] = unsupported
}
registerSingleton(ITimelineService, TimelineService, InstantiationType.Delayed)
class TestService implements ITestService {
  _serviceBrand: undefined
  getTestsRelatedToCode: ITestService['getTestsRelatedToCode'] = async () => []
  getCodeRelatedToTest: ITestService['getCodeRelatedToTest'] = async () => []
  registerExtHost: ITestService['registerExtHost'] = () => Disposable.None
  @Unsupported
  provideTestFollowups: ITestService['provideTestFollowups'] = unsupported
  onDidCancelTestRun: ITestService['onDidCancelTestRun'] = Event.None
  @Unsupported
  get excluded(): ITestService['excluded'] {
    return unsupported()
  }
  @Unsupported
  get collection(): ITestService['collection'] {
    return unsupported()
  }
  onWillProcessDiff: ITestService['onWillProcessDiff'] = Event.None
  onDidProcessDiff: ITestService['onDidProcessDiff'] = Event.None
  @Unsupported
  get showInlineOutput(): ITestService['showInlineOutput'] {
    return unsupported()
  }
  registerTestController: ITestService['registerTestController'] = () => Disposable.None
  getTestController: ITestService['getTestController'] = () => undefined
  getTestControllers: ITestService['getTestControllers'] = () => []
  @Unsupported
  refreshTests: ITestService['refreshTests'] = unsupported
  @Unsupported
  cancelRefreshTests: ITestService['cancelRefreshTests'] = unsupported
  @Unsupported
  startContinuousRun: ITestService['startContinuousRun'] = unsupported
  @Unsupported
  runTests: ITestService['runTests'] = unsupported
  @Unsupported
  runResolvedTests: ITestService['runResolvedTests'] = unsupported
  @Unsupported
  syncTests: ITestService['syncTests'] = unsupported
  @Unsupported
  cancelTestRun: ITestService['cancelTestRun'] = unsupported
  @Unsupported
  publishDiff: ITestService['publishDiff'] = unsupported
}
registerSingleton(ITestService, TestService, InstantiationType.Delayed)
class SecretStorageService implements ISecretStorageService {
  _serviceBrand: undefined
  onDidChangeSecret: ISecretStorageService['onDidChangeSecret'] = Event.None
  type: ISecretStorageService['type'] = 'in-memory' as const
  get: ISecretStorageService['get'] = async () => undefined
  @Unsupported
  set: ISecretStorageService['set'] = unsupported
  @Unsupported
  delete: ISecretStorageService['delete'] = unsupported
}
registerSingleton(ISecretStorageService, SecretStorageService, InstantiationType.Delayed)
class ShareService implements IShareService {
  _serviceBrand: undefined
  registerShareProvider: IShareService['registerShareProvider'] = () => Disposable.None
  getShareActions: IShareService['getShareActions'] = () => []
  provideShare: IShareService['provideShare'] = async () => undefined
}
registerSingleton(IShareService, ShareService, InstantiationType.Delayed)
class UserDataProfileImportExportService implements IUserDataProfileImportExportService {
  _serviceBrand: undefined
  createProfileFromTemplate: IUserDataProfileImportExportService['createProfileFromTemplate'] =
    async () => undefined
  resolveProfileTemplate: IUserDataProfileImportExportService['resolveProfileTemplate'] =
    async () => null
  @Unsupported
  createFromProfile: IUserDataProfileImportExportService['createFromProfile'] = unsupported
  registerProfileContentHandler: IUserDataProfileImportExportService['registerProfileContentHandler'] =
    () => Disposable.None
  unregisterProfileContentHandler: IUserDataProfileImportExportService['unregisterProfileContentHandler'] =
    () => {}
  @Unsupported
  exportProfile: IUserDataProfileImportExportService['exportProfile'] = unsupported
  @Unsupported
  createTroubleshootProfile: IUserDataProfileImportExportService['createTroubleshootProfile'] =
    unsupported
}
registerSingleton(
  IUserDataProfileImportExportService,
  UserDataProfileImportExportService,
  InstantiationType.Delayed
)
class WorkbenchIssueService implements IWorkbenchIssueService {
  _serviceBrand: undefined
  @Unsupported
  openReporter: IWorkbenchIssueService['openReporter'] = unsupported
}
registerSingleton(IWorkbenchIssueService, WorkbenchIssueService, InstantiationType.Delayed)
class SCMViewService implements ISCMViewService {
  _serviceBrand: undefined
  @Unsupported
  get activeRepository(): ISCMViewService['activeRepository'] {
    return unsupported()
  }
  @Unsupported
  get menus(): ISCMViewService['menus'] {
    return unsupported()
  }
  repositories: ISCMViewService['repositories'] = []
  onDidChangeRepositories: ISCMViewService['onDidChangeRepositories'] = Event.None
  visibleRepositories: ISCMViewService['visibleRepositories'] = []
  onDidChangeVisibleRepositories: ISCMViewService['onDidChangeVisibleRepositories'] = Event.None
  isVisible: ISCMViewService['isVisible'] = () => false
  @Unsupported
  toggleVisibility: ISCMViewService['toggleVisibility'] = unsupported
  @Unsupported
  toggleSortKey: ISCMViewService['toggleSortKey'] = unsupported
  focusedRepository: ISCMViewService['focusedRepository'] = undefined
  onDidFocusRepository: ISCMViewService['onDidFocusRepository'] = Event.None
  @Unsupported
  focus: ISCMViewService['focus'] = unsupported
  @Unsupported
  pinActiveRepository: ISCMViewService['pinActiveRepository'] = unsupported

  selectionModeConfig: ISCMViewService['selectionModeConfig'] = constObservable(
    ISCMRepositorySelectionMode.Single
  )
  explorerEnabledConfig: ISCMViewService['explorerEnabledConfig'] = constObservable(false)
  graphShowIncomingChangesConfig: ISCMViewService['graphShowIncomingChangesConfig'] =
    constObservable(false)
  graphShowOutgoingChangesConfig: ISCMViewService['graphShowOutgoingChangesConfig'] =
    constObservable(false)
  @Unsupported
  toggleSelectionMode: ISCMViewService['toggleSelectionMode'] = unsupported
  didFinishLoadingRepositories: ISCMViewService['didFinishLoadingRepositories'] =
    constObservable(true)
}
registerSingleton(ISCMViewService, SCMViewService, InstantiationType.Delayed)
class NotebookExecutionStateService implements INotebookExecutionStateService {
  _serviceBrand: undefined
  getLastCompletedCellForNotebook: INotebookExecutionStateService['getLastCompletedCellForNotebook'] =
    () => undefined
  onDidChangeExecution: INotebookExecutionStateService['onDidChangeExecution'] = Event.None
  onDidChangeLastRunFailState: INotebookExecutionStateService['onDidChangeLastRunFailState'] =
    Event.None
  @Unsupported
  forceCancelNotebookExecutions: INotebookExecutionStateService['forceCancelNotebookExecutions'] =
    unsupported
  @Unsupported
  getCellExecutionsForNotebook: INotebookExecutionStateService['getCellExecutionsForNotebook'] =
    unsupported
  @Unsupported
  getCellExecutionsByHandleForNotebook: INotebookExecutionStateService['getCellExecutionsByHandleForNotebook'] =
    unsupported
  @Unsupported
  getCellExecution: INotebookExecutionStateService['getCellExecution'] = unsupported
  @Unsupported
  createCellExecution: INotebookExecutionStateService['createCellExecution'] = unsupported
  @Unsupported
  getExecution: INotebookExecutionStateService['getExecution'] = unsupported
  @Unsupported
  createExecution: INotebookExecutionStateService['createExecution'] = unsupported
  @Unsupported
  getLastFailedCellForNotebook: INotebookExecutionStateService['getLastFailedCellForNotebook'] =
    unsupported
}
registerSingleton(
  INotebookExecutionStateService,
  NotebookExecutionStateService,
  InstantiationType.Delayed
)
class TestProfileService implements ITestProfileService {
  _serviceBrand: undefined
  getDefaultProfileForTest: ITestProfileService['getDefaultProfileForTest'] = () => undefined
  onDidChange: ITestProfileService['onDidChange'] = Event.None
  @Unsupported
  addProfile: ITestProfileService['addProfile'] = unsupported
  @Unsupported
  updateProfile: ITestProfileService['updateProfile'] = unsupported
  @Unsupported
  removeProfile: ITestProfileService['removeProfile'] = unsupported
  @Unsupported
  capabilitiesForTest: ITestProfileService['capabilitiesForTest'] = unsupported
  @Unsupported
  configure: ITestProfileService['configure'] = unsupported
  all: ITestProfileService['all'] = () => []
  getGroupDefaultProfiles: ITestProfileService['getGroupDefaultProfiles'] = () => []
  @Unsupported
  setGroupDefaultProfiles: ITestProfileService['setGroupDefaultProfiles'] = unsupported
  getControllerProfiles: ITestProfileService['getControllerProfiles'] = () => []
}
registerSingleton(ITestProfileService, TestProfileService, InstantiationType.Delayed)
class EncryptionService implements IEncryptionService {
  @Unsupported
  setUsePlainTextEncryption: IEncryptionService['setUsePlainTextEncryption'] = unsupported
  @Unsupported
  getKeyStorageProvider: IEncryptionService['getKeyStorageProvider'] = unsupported
  _serviceBrand: undefined
  @Unsupported
  encrypt: IEncryptionService['encrypt'] = unsupported
  @Unsupported
  decrypt: IEncryptionService['decrypt'] = unsupported
  @Unsupported
  isEncryptionAvailable: IEncryptionService['isEncryptionAvailable'] = unsupported
}
registerSingleton(IEncryptionService, EncryptionService, InstantiationType.Delayed)
class TestResultService implements ITestResultService {
  _serviceBrand: undefined
  onResultsChanged: ITestResultService['onResultsChanged'] = Event.None
  onTestChanged: ITestResultService['onTestChanged'] = Event.None
  results: ITestResultService['results'] = []
  @Unsupported
  clear: ITestResultService['clear'] = unsupported
  @Unsupported
  createLiveResult: ITestResultService['createLiveResult'] = unsupported
  @Unsupported
  push: ITestResultService['push'] = unsupported
  getResult: ITestResultService['getResult'] = () => undefined
  getStateById: ITestResultService['getStateById'] = () => undefined
}
registerSingleton(ITestResultService, TestResultService, InstantiationType.Delayed)
class TestResultStorage implements ITestResultStorage {
  _serviceBrand: undefined
  @Unsupported
  read: ITestResultStorage['read'] = unsupported
  @Unsupported
  persist: ITestResultStorage['persist'] = unsupported
}
registerSingleton(ITestResultStorage, TestResultStorage, InstantiationType.Delayed)
class TestingDecorationsService implements ITestingDecorationsService {
  _serviceBrand: undefined
  @Unsupported
  updateDecorationsAlternateAction: ITestingDecorationsService['updateDecorationsAlternateAction'] =
    unsupported
  onDidChange: ITestingDecorationsService['onDidChange'] = Event.None
  @Unsupported
  invalidateResultMessage: ITestingDecorationsService['invalidateResultMessage'] = unsupported
  @Unsupported
  syncDecorations: ITestingDecorationsService['syncDecorations'] = unsupported
  @Unsupported
  getDecoratedTestPosition: ITestingDecorationsService['getDecoratedTestPosition'] = unsupported
}
registerSingleton(ITestingDecorationsService, TestingDecorationsService, InstantiationType.Delayed)
class UserDataInitializationService implements IUserDataInitializationService {
  _serviceBrand: undefined
  requiresInitialization: IUserDataInitializationService['requiresInitialization'] = async () =>
    false
  whenInitializationFinished: IUserDataInitializationService['whenInitializationFinished'] =
    async () => {}
  initializeRequiredResources: IUserDataInitializationService['initializeRequiredResources'] =
    async () => {}
  initializeInstalledExtensions: IUserDataInitializationService['initializeInstalledExtensions'] =
    async () => {}
  initializeOtherResources: IUserDataInitializationService['initializeOtherResources'] =
    async () => {}
}
registerSingleton(
  IUserDataInitializationService,
  UserDataInitializationService,
  InstantiationType.Delayed
)
registerSingleton(IDiagnosticsService, NullDiagnosticsService, InstantiationType.Delayed)
class NotebookSearchService implements INotebookSearchService {
  notebookSearch: INotebookSearchService['notebookSearch'] = () => {
    return {
      openFilesToScan: new ResourceSet(),
      completeData: Promise.resolve({
        results: [],
        messages: []
      }),
      allScannedFiles: Promise.resolve(new ResourceSet())
    }
  }
  _serviceBrand: undefined
}
registerSingleton(INotebookSearchService, NotebookSearchService, InstantiationType.Delayed)
class LanguageModelsService implements ILanguageModelsService {
  _serviceBrand: undefined
  @Unsupported
  sendChatRequest: ILanguageModelsService['sendChatRequest'] = unsupported
  @Unsupported
  selectLanguageModels: ILanguageModelsService['selectLanguageModels'] = unsupported
  @Unsupported
  computeTokenLength: ILanguageModelsService['computeTokenLength'] = unsupported
  onDidChangeLanguageModels: ILanguageModelsService['onDidChangeLanguageModels'] = Event.None
  getLanguageModelIds: ILanguageModelsService['getLanguageModelIds'] = () => []
  lookupLanguageModel: ILanguageModelsService['lookupLanguageModel'] = () => undefined
  getVendors: ILanguageModelsService['getVendors'] = () => []
  registerLanguageModelProvider: ILanguageModelsService['registerLanguageModelProvider'] = () =>
    Disposable.None

  onDidChangeLanguageModelVendors: ILanguageModelsService['onDidChangeLanguageModelVendors'] =
    Event.None
  lookupLanguageModelByQualifiedName: ILanguageModelsService['lookupLanguageModelByQualifiedName'] =
    () => undefined
  getLanguageModelGroups: ILanguageModelsService['getLanguageModelGroups'] = () => []
  hasResolvedVendor: ILanguageModelsService['hasResolvedVendor'] = () => false
  @Unsupported
  deltaLanguageModelChatProviderDescriptors: ILanguageModelsService['deltaLanguageModelChatProviderDescriptors'] =
    unsupported

  @Unsupported
  addLanguageModelsProviderGroup: ILanguageModelsService['addLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  removeLanguageModelsProviderGroup: ILanguageModelsService['removeLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  configureLanguageModelsProviderGroup: ILanguageModelsService['configureLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  renameLanguageModelsProviderGroup: ILanguageModelsService['renameLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  updateLanguageModelsProviderGroupApiKey: ILanguageModelsService['updateLanguageModelsProviderGroupApiKey'] =
    unsupported
  @Unsupported
  addLanguageModelsProviderGroupModel: ILanguageModelsService['addLanguageModelsProviderGroupModel'] =
    unsupported
  @Unsupported
  openLanguageModelsProviderGroupSettings: ILanguageModelsService['openLanguageModelsProviderGroupSettings'] =
    unsupported
  @Unsupported
  migrateLanguageModelsProviderGroup: ILanguageModelsService['migrateLanguageModelsProviderGroup'] =
    unsupported

  @Unsupported
  getModelsControlManifest: ILanguageModelsService['getModelsControlManifest'] = unsupported
  onDidChangeModelsControlManifest: ILanguageModelsService['onDidChangeModelsControlManifest'] =
    Event.None
  restrictedChatParticipants: ILanguageModelsService['restrictedChatParticipants'] =
    constObservable({})

  getModelConfiguration: ILanguageModelsService['getModelConfiguration'] = () => undefined
  setModelConfiguration: ILanguageModelsService['setModelConfiguration'] = async () => {}
  getModelConfigurationActions: ILanguageModelsService['getModelConfigurationActions'] = () => []
  configureModel: ILanguageModelsService['configureModel'] = async () => {}

  getPinnedModelIds: ILanguageModelsService['getPinnedModelIds'] = () => []
  pinModel: ILanguageModelsService['pinModel'] = () => {}
  unpinModel: ILanguageModelsService['unpinModel'] = () => {}
  isModelPinned: ILanguageModelsService['isModelPinned'] = () => false
  onDidChangePinnedModels: ILanguageModelsService['onDidChangePinnedModels'] = Event.None
  isModelHidden: ILanguageModelsService['isModelHidden'] = () => false
  isGroupHidden: ILanguageModelsService['isGroupHidden'] = () => false
  setModelHidden: ILanguageModelsService['setModelHidden'] = () => {}
  setModelsHidden: ILanguageModelsService['setModelsHidden'] = () => {}
  setGroupHidden: ILanguageModelsService['setGroupHidden'] = () => {}
  getHiddenModelIds: ILanguageModelsService['getHiddenModelIds'] = () => []
  onDidChangeModelVisibility: ILanguageModelsService['onDidChangeModelVisibility'] = Event.None
}
registerSingleton(ILanguageModelsService, LanguageModelsService, InstantiationType.Delayed)
class ChatSlashCommandService implements IChatSlashCommandService {
  onDidChangeCommands: IChatSlashCommandService['onDidChangeCommands'] = Event.None
  registerSlashCommand: IChatSlashCommandService['registerSlashCommand'] = () => Disposable.None
  @Unsupported
  executeCommand: IChatSlashCommandService['executeCommand'] = unsupported
  @Unsupported
  getCommands: IChatSlashCommandService['getCommands'] = unsupported
  @Unsupported
  hasCommand: IChatSlashCommandService['hasCommand'] = unsupported
  _serviceBrand: undefined
}
registerSingleton(IChatSlashCommandService, ChatSlashCommandService, InstantiationType.Delayed)
class ChatVariablesService implements IChatVariablesService {
  _serviceBrand: undefined
  @Unsupported
  getDynamicVariables: IChatVariablesService['getDynamicVariables'] = unsupported
  @Unsupported
  getSelectedToolAndToolSets: IChatVariablesService['getSelectedToolAndToolSets'] = unsupported
}
registerSingleton(IChatVariablesService, ChatVariablesService, InstantiationType.Delayed)
class AiRelatedInformationService implements IAiRelatedInformationService {
  isEnabled: IAiRelatedInformationService['isEnabled'] = () => false
  @Unsupported
  getRelatedInformation: IAiRelatedInformationService['getRelatedInformation'] = unsupported
  registerAiRelatedInformationProvider: IAiRelatedInformationService['registerAiRelatedInformationProvider'] =
    () => Disposable.None
  _serviceBrand: undefined
}
registerSingleton(
  IAiRelatedInformationService,
  AiRelatedInformationService,
  InstantiationType.Delayed
)
class AiEmbeddingVectorService implements IAiEmbeddingVectorService {
  _serviceBrand: undefined
  isEnabled: IAiEmbeddingVectorService['isEnabled'] = () => false
  @Unsupported
  getEmbeddingVector: IAiEmbeddingVectorService['getEmbeddingVector'] = unsupported
  registerAiEmbeddingVectorProvider: IAiEmbeddingVectorService['registerAiEmbeddingVectorProvider'] =
    () => Disposable.None
}
registerSingleton(IAiEmbeddingVectorService, AiEmbeddingVectorService, InstantiationType.Delayed)
class AiSettingsSearchService implements IAiSettingsSearchService {
  _serviceBrand: undefined
  isEnabled: IAiSettingsSearchService['isEnabled'] = () => false
  @Unsupported
  startSearch: IAiSettingsSearchService['startSearch'] = unsupported
  getEmbeddingsResults: IAiSettingsSearchService['getEmbeddingsResults'] = async () => []
  getLLMRankedResults: IAiSettingsSearchService['getLLMRankedResults'] = async () => []
  registerSettingsSearchProvider: IAiSettingsSearchService['registerSettingsSearchProvider'] = () =>
    Disposable.None
  @Unsupported
  handleSearchResult: IAiSettingsSearchService['handleSearchResult'] = unsupported
  onProviderRegistered: IAiSettingsSearchService['onProviderRegistered'] = Event.None
}
registerSingleton(IAiSettingsSearchService, AiSettingsSearchService, InstantiationType.Delayed)
class SignService implements ISignService {
  _serviceBrand: undefined
  private static _nextId = 1
  createNewMessage: ISignService['createNewMessage'] = async (value: string): Promise<IMessage> => {
    const id = String(SignService._nextId++)
    return {
      id,
      data: value
    }
  }
  validate: ISignService['validate'] = async (): Promise<boolean> => {
    return true
  }
  sign: ISignService['sign'] = async (value: string): Promise<string> => {
    return value
  }
}
registerSingleton(ISignService, SignService, InstantiationType.Delayed)
class TestingContinuousRunService implements ITestingContinuousRunService {
  _serviceBrand: undefined
  @Unsupported
  isEnabledForProfile: ITestingContinuousRunService['isEnabledForProfile'] = unsupported
  @Unsupported
  stopProfile: ITestingContinuousRunService['stopProfile'] = unsupported
  lastRunProfileIds: ITestingContinuousRunService['lastRunProfileIds'] = new Set<number>()
  onDidChange: ITestingContinuousRunService['onDidChange'] = Event.None
  isSpecificallyEnabledFor: ITestingContinuousRunService['isSpecificallyEnabledFor'] = () => false
  isEnabledForAParentOf: ITestingContinuousRunService['isEnabledForAParentOf'] = () => false
  isEnabledForAChildOf: ITestingContinuousRunService['isEnabledForAChildOf'] = () => false
  isEnabled: ITestingContinuousRunService['isEnabled'] = () => false
  @Unsupported
  start: ITestingContinuousRunService['start'] = unsupported
  @Unsupported
  stop: ITestingContinuousRunService['stop'] = unsupported
}
registerSingleton(
  ITestingContinuousRunService,
  TestingContinuousRunService,
  InstantiationType.Delayed
)
class TestExplorerFilterState implements ITestExplorerFilterState {
  _serviceBrand: undefined
  onDidSelectTestInExplorer: ITestExplorerFilterState['onDidSelectTestInExplorer'] = Event.None
  @Unsupported
  didSelectTestInExplorer: ITestExplorerFilterState['didSelectTestInExplorer'] = unsupported
  @Unsupported
  get text(): ITestExplorerFilterState['text'] {
    return unsupported()
  }
  @Unsupported
  get reveal(): ITestExplorerFilterState['reveal'] {
    return unsupported()
  }
  onDidRequestInputFocus: ITestExplorerFilterState['onDidRequestInputFocus'] = Event.None
  @Unsupported
  get globList(): ITestExplorerFilterState['globList'] {
    return unsupported()
  }
  @Unsupported
  get includeTags(): ITestExplorerFilterState['includeTags'] {
    return unsupported()
  }
  @Unsupported
  get excludeTags(): ITestExplorerFilterState['excludeTags'] {
    return unsupported()
  }
  @Unsupported
  get fuzzy(): ITestExplorerFilterState['fuzzy'] {
    return unsupported()
  }
  @Unsupported
  focusInput: ITestExplorerFilterState['focusInput'] = unsupported
  @Unsupported
  setText: ITestExplorerFilterState['setText'] = unsupported
  isFilteringFor: ITestExplorerFilterState['isFilteringFor'] = () => false
  @Unsupported
  toggleFilteringFor: ITestExplorerFilterState['toggleFilteringFor'] = unsupported
}
registerSingleton(ITestExplorerFilterState, TestExplorerFilterState, InstantiationType.Delayed)
class TestingPeekOpener implements ITestingPeekOpener {
  _serviceBrand: undefined
  @Unsupported
  get historyVisible(): ITestingPeekOpener['historyVisible'] {
    return unsupported()
  }
  @Unsupported
  tryPeekFirstError: ITestingPeekOpener['tryPeekFirstError'] = unsupported
  @Unsupported
  peekUri: ITestingPeekOpener['peekUri'] = unsupported
  @Unsupported
  openCurrentInEditor: ITestingPeekOpener['openCurrentInEditor'] = unsupported
  @Unsupported
  open: ITestingPeekOpener['open'] = unsupported
  @Unsupported
  closeAllPeeks: ITestingPeekOpener['closeAllPeeks'] = unsupported
}
registerSingleton(ITestingPeekOpener, TestingPeekOpener, InstantiationType.Delayed)
class AuxiliaryWindowService implements IAuxiliaryWindowService {
  _serviceBrand: undefined
  getWindow: IAuxiliaryWindowService['getWindow'] = () => undefined
  onDidOpenAuxiliaryWindow: IAuxiliaryWindowService['onDidOpenAuxiliaryWindow'] = Event.None
  @Unsupported
  open: IAuxiliaryWindowService['open'] = unsupported
}
registerSingleton(IAuxiliaryWindowService, AuxiliaryWindowService, InstantiationType.Delayed)
class SpeechService implements ISpeechService {
  _serviceBrand: undefined
  onDidStartTextToSpeechSession: ISpeechService['onDidStartTextToSpeechSession'] = Event.None
  onDidEndTextToSpeechSession: ISpeechService['onDidEndTextToSpeechSession'] = Event.None
  hasActiveTextToSpeechSession: ISpeechService['hasActiveTextToSpeechSession'] = false
  @Unsupported
  createTextToSpeechSession: ISpeechService['createTextToSpeechSession'] = unsupported
  onDidChangeHasSpeechProvider: ISpeechService['onDidChangeHasSpeechProvider'] = Event.None
  onDidStartSpeechToTextSession: ISpeechService['onDidStartSpeechToTextSession'] = Event.None
  onDidEndSpeechToTextSession: ISpeechService['onDidEndSpeechToTextSession'] = Event.None
  hasActiveSpeechToTextSession: ISpeechService['hasActiveSpeechToTextSession'] = false
  onDidStartKeywordRecognition: ISpeechService['onDidStartKeywordRecognition'] = Event.None
  onDidEndKeywordRecognition: ISpeechService['onDidEndKeywordRecognition'] = Event.None
  hasActiveKeywordRecognition: ISpeechService['hasActiveKeywordRecognition'] = false
  @Unsupported
  recognizeKeyword: ISpeechService['recognizeKeyword'] = unsupported
  hasSpeechProvider: ISpeechService['hasSpeechProvider'] = false
  registerSpeechProvider: ISpeechService['registerSpeechProvider'] = () => Disposable.None
  registerVoiceLiveSessionProvider: ISpeechService['registerVoiceLiveSessionProvider'] = () =>
    Disposable.None
  createVoiceLiveSession: ISpeechService['createVoiceLiveSession'] = async () => undefined
  @Unsupported
  createSpeechToTextSession: ISpeechService['createSpeechToTextSession'] = unsupported
}
registerSingleton(ISpeechService, SpeechService, InstantiationType.Delayed)
class TestCoverageService implements ITestCoverageService {
  _serviceBrand: undefined
  @Unsupported
  get showInline(): ITestCoverageService['showInline'] {
    return unsupported()
  }
  @Unsupported
  get filterToTest(): ITestCoverageService['filterToTest'] {
    return unsupported()
  }
  @Unsupported
  get selected(): ITestCoverageService['selected'] {
    return unsupported()
  }
  @Unsupported
  openCoverage: ITestCoverageService['openCoverage'] = unsupported
  @Unsupported
  closeCoverage: ITestCoverageService['closeCoverage'] = unsupported
}
registerSingleton(ITestCoverageService, TestCoverageService, InstantiationType.Delayed)
class ChatAccessibilityService implements IChatAccessibilityService {
  _serviceBrand: undefined
  @Unsupported
  acceptRequest: IChatAccessibilityService['acceptRequest'] = unsupported
  @Unsupported
  acceptResponse: IChatAccessibilityService['acceptResponse'] = unsupported
  @Unsupported
  acceptElicitation: IChatAccessibilityService['acceptElicitation'] = unsupported
  @Unsupported
  disposeRequest: IChatAccessibilityService['disposeRequest'] = unsupported
}
registerSingleton(IChatAccessibilityService, ChatAccessibilityService, InstantiationType.Delayed)
class ChatWidgetHistoryService implements IChatWidgetHistoryService {
  _serviceBrand: undefined
  @Unsupported
  clearHistory: IChatWidgetHistoryService['clearHistory'] = unsupported
  getHistory: IChatWidgetHistoryService['getHistory'] = () => []
  onDidChangeHistory: IChatWidgetHistoryService['onDidChangeHistory'] = Event.None
  @Unsupported
  append: IChatWidgetHistoryService['append'] = unsupported
  moveHistory: IChatWidgetHistoryService['moveHistory'] = () => {}
}
registerSingleton(IChatWidgetHistoryService, ChatWidgetHistoryService, InstantiationType.Delayed)
class ChatCodeBlockContextProviderService implements IChatCodeBlockContextProviderService {
  _serviceBrand: undefined
  providers: IChatCodeBlockContextProviderService['providers'] = []
  registerProvider: IChatCodeBlockContextProviderService['registerProvider'] = () => Disposable.None
}
registerSingleton(
  IChatCodeBlockContextProviderService,
  ChatCodeBlockContextProviderService,
  InstantiationType.Delayed
)
class InlineChatSessionService implements IInlineChatSessionService {
  _serviceBrand: undefined
  onWillStartSession: IInlineChatSessionService['onWillStartSession'] = Event.None
  @Unsupported
  createSession: IInlineChatSessionService['createSession'] = unsupported
  onDidChangeSessions = Event.None
  getSessionBySessionUri: IInlineChatSessionService['getSessionBySessionUri'] = () => undefined

  getSessionByTextModel: IInlineChatSessionService['getSessionByTextModel'] = () => undefined
}
registerSingleton(IInlineChatSessionService, InlineChatSessionService, InstantiationType.Delayed)
class NotebookEditorWorkerService implements INotebookEditorWorkerService {
  _serviceBrand: undefined
  canComputeDiff: INotebookEditorWorkerService['canComputeDiff'] = () => false
  @Unsupported
  computeDiff: INotebookEditorWorkerService['computeDiff'] = unsupported
  canPromptRecommendation: INotebookEditorWorkerService['canPromptRecommendation'] = async () =>
    false
}
registerSingleton(
  INotebookEditorWorkerService,
  NotebookEditorWorkerService,
  InstantiationType.Delayed
)
class NotebookKernelHistoryService implements INotebookKernelHistoryService {
  _serviceBrand: undefined
  @Unsupported
  getKernels: INotebookKernelHistoryService['getKernels'] = unsupported
  @Unsupported
  addMostRecentKernel: INotebookKernelHistoryService['addMostRecentKernel'] = unsupported
}
registerSingleton(
  INotebookKernelHistoryService,
  NotebookKernelHistoryService,
  InstantiationType.Delayed
)
class NotebookExecutionService implements INotebookExecutionService {
  _serviceBrand: undefined
  @Unsupported
  executeNotebookCells: INotebookExecutionService['executeNotebookCells'] = unsupported
  @Unsupported
  cancelNotebookCells: INotebookExecutionService['cancelNotebookCells'] = unsupported
  @Unsupported
  cancelNotebookCellHandles: INotebookExecutionService['cancelNotebookCellHandles'] = unsupported
  registerExecutionParticipant: INotebookExecutionService['registerExecutionParticipant'] = () =>
    Disposable.None
}
registerSingleton(INotebookExecutionService, NotebookExecutionService, InstantiationType.Delayed)
class NotebookKeymapService implements INotebookKeymapService {
  _serviceBrand: undefined
}
registerSingleton(INotebookKeymapService, NotebookKeymapService, InstantiationType.Delayed)
class NotebookLoggingService implements INotebookLoggingService {
  _serviceBrand: undefined
  @Unsupported
  info: INotebookLoggingService['info'] = unsupported
  @Unsupported
  debug: INotebookLoggingService['debug'] = unsupported
  @Unsupported
  warn: INotebookLoggingService['warn'] = unsupported
  @Unsupported
  error: INotebookLoggingService['error'] = unsupported
  @Unsupported
  trace: INotebookLoggingService['error'] = unsupported
}
registerSingleton(INotebookLoggingService, NotebookLoggingService, InstantiationType.Delayed)
class WalkthroughsService implements IWalkthroughsService {
  _serviceBrand: undefined
  onDidAddWalkthrough: IWalkthroughsService['onDidAddWalkthrough'] = Event.None
  onDidRemoveWalkthrough: IWalkthroughsService['onDidRemoveWalkthrough'] = Event.None
  onDidChangeWalkthrough: IWalkthroughsService['onDidChangeWalkthrough'] = Event.None
  onDidProgressStep: IWalkthroughsService['onDidProgressStep'] = Event.None
  getWalkthroughs: IWalkthroughsService['getWalkthroughs'] = () => []
  @Unsupported
  getWalkthrough: IWalkthroughsService['getWalkthrough'] = unsupported
  registerWalkthrough: IWalkthroughsService['registerWalkthrough'] = () => {}
  @Unsupported
  progressByEvent: IWalkthroughsService['progressByEvent'] = unsupported
  @Unsupported
  progressStep: IWalkthroughsService['progressStep'] = unsupported
  @Unsupported
  deprogressStep: IWalkthroughsService['deprogressStep'] = unsupported
  @Unsupported
  markWalkthroughOpened: IWalkthroughsService['markWalkthroughOpened'] = unsupported
}
registerSingleton(IWalkthroughsService, WalkthroughsService, InstantiationType.Delayed)
class UserDataSyncStoreManagementService implements IUserDataSyncStoreManagementService {
  _serviceBrand: undefined
  onDidChangeUserDataSyncStore: IUserDataSyncStoreManagementService['onDidChangeUserDataSyncStore'] =
    Event.None
  userDataSyncStore: IUserDataSyncStoreManagementService['userDataSyncStore'] = undefined
  @Unsupported
  switch: IUserDataSyncStoreManagementService['switch'] = unsupported
  @Unsupported
  getPreviousUserDataSyncStore: IUserDataSyncStoreManagementService['getPreviousUserDataSyncStore'] =
    unsupported
}
registerSingleton(
  IUserDataSyncStoreManagementService,
  UserDataSyncStoreManagementService,
  InstantiationType.Delayed
)
class UserDataSyncStoreService implements IUserDataSyncStoreService {
  _serviceBrand: undefined
  onDidChangeDonotMakeRequestsUntil: IUserDataSyncStoreService['onDidChangeDonotMakeRequestsUntil'] =
    Event.None
  donotMakeRequestsUntil: IUserDataSyncStoreService['donotMakeRequestsUntil'] = undefined
  onTokenFailed: IUserDataSyncStoreService['onTokenFailed'] = Event.None
  onTokenSucceed: IUserDataSyncStoreService['onTokenSucceed'] = Event.None
  @Unsupported
  setAuthToken: IUserDataSyncStoreService['setAuthToken'] = unsupported
  @Unsupported
  manifest: IUserDataSyncStoreService['manifest'] = unsupported
  @Unsupported
  readResource: IUserDataSyncStoreService['readResource'] = unsupported
  @Unsupported
  writeResource: IUserDataSyncStoreService['writeResource'] = unsupported
  @Unsupported
  deleteResource: IUserDataSyncStoreService['deleteResource'] = unsupported
  @Unsupported
  getAllResourceRefs: IUserDataSyncStoreService['getAllResourceRefs'] = unsupported
  @Unsupported
  resolveResourceContent: IUserDataSyncStoreService['resolveResourceContent'] = unsupported
  @Unsupported
  getAllCollections: IUserDataSyncStoreService['getAllCollections'] = unsupported
  @Unsupported
  createCollection: IUserDataSyncStoreService['createCollection'] = unsupported
  @Unsupported
  deleteCollection: IUserDataSyncStoreService['deleteCollection'] = unsupported
  @Unsupported
  getActivityData: IUserDataSyncStoreService['getActivityData'] = unsupported
  @Unsupported
  clear: IUserDataSyncStoreService['clear'] = unsupported
  getLatestData: IUserDataSyncStoreService['getLatestData'] = async () => null
}
registerSingleton(IUserDataSyncStoreService, UserDataSyncStoreService, InstantiationType.Delayed)
class UserDataSyncLogService implements IUserDataSyncLogService {
  _serviceBrand: undefined
  onDidChangeLogLevel: IUserDataSyncLogService['onDidChangeLogLevel'] = Event.None
  @Unsupported
  getLevel: IUserDataSyncLogService['getLevel'] = unsupported
  @Unsupported
  setLevel: IUserDataSyncLogService['setLevel'] = unsupported
  @Unsupported
  trace: IUserDataSyncLogService['trace'] = unsupported
  @Unsupported
  debug: IUserDataSyncLogService['debug'] = unsupported
  @Unsupported
  info: IUserDataSyncLogService['info'] = unsupported
  @Unsupported
  warn: IUserDataSyncLogService['warn'] = unsupported
  @Unsupported
  error: IUserDataSyncLogService['error'] = unsupported
  @Unsupported
  flush: IUserDataSyncLogService['flush'] = unsupported
  @Unsupported
  dispose: IUserDataSyncLogService['dispose'] = unsupported
}
registerSingleton(IUserDataSyncLogService, UserDataSyncLogService, InstantiationType.Delayed)
class UserDataSyncService implements IUserDataSyncService {
  _serviceBrand: undefined
  status: IUserDataSyncService['status'] = SyncStatus.Uninitialized
  onDidChangeStatus: IUserDataSyncService['onDidChangeStatus'] = Event.None
  conflicts: IUserDataSyncService['conflicts'] = []
  onDidChangeConflicts: IUserDataSyncService['onDidChangeConflicts'] = Event.None
  onDidChangeLocal: IUserDataSyncService['onDidChangeLocal'] = Event.None
  onSyncErrors: IUserDataSyncService['onSyncErrors'] = Event.None
  lastSyncTime: number | undefined
  onDidChangeLastSyncTime: IUserDataSyncService['onDidChangeLastSyncTime'] = Event.None
  onDidResetRemote: IUserDataSyncService['onDidResetRemote'] = Event.None
  onDidResetLocal: IUserDataSyncService['onDidResetLocal'] = Event.None
  @Unsupported
  createSyncTask: IUserDataSyncService['createSyncTask'] = unsupported
  @Unsupported
  createManualSyncTask: IUserDataSyncService['createManualSyncTask'] = unsupported
  @Unsupported
  resolveContent: IUserDataSyncService['resolveContent'] = unsupported
  @Unsupported
  accept: IUserDataSyncService['accept'] = unsupported
  @Unsupported
  reset: IUserDataSyncService['reset'] = unsupported
  @Unsupported
  resetRemote: IUserDataSyncService['resetRemote'] = unsupported
  @Unsupported
  cleanUpRemoteData: IUserDataSyncService['cleanUpRemoteData'] = unsupported
  @Unsupported
  resetLocal: IUserDataSyncService['resetLocal'] = unsupported
  @Unsupported
  hasLocalData: IUserDataSyncService['hasLocalData'] = unsupported
  @Unsupported
  hasPreviouslySynced: IUserDataSyncService['hasPreviouslySynced'] = unsupported
  @Unsupported
  replace: IUserDataSyncService['replace'] = unsupported
  @Unsupported
  saveRemoteActivityData: IUserDataSyncService['saveRemoteActivityData'] = unsupported
  @Unsupported
  extractActivityData: IUserDataSyncService['extractActivityData'] = unsupported
}
registerSingleton(IUserDataSyncService, UserDataSyncService, InstantiationType.Delayed)
class UserDataSyncMachinesService implements IUserDataSyncMachinesService {
  _serviceBrand: undefined
  onDidChange: IUserDataSyncMachinesService['onDidChange'] = Event.None
  @Unsupported
  getMachines: IUserDataSyncMachinesService['getMachines'] = unsupported
  @Unsupported
  addCurrentMachine: IUserDataSyncMachinesService['addCurrentMachine'] = unsupported
  @Unsupported
  removeCurrentMachine: IUserDataSyncMachinesService['removeCurrentMachine'] = unsupported
  @Unsupported
  renameMachine: IUserDataSyncMachinesService['renameMachine'] = unsupported
  @Unsupported
  setEnablements: IUserDataSyncMachinesService['setEnablements'] = unsupported
}
registerSingleton(
  IUserDataSyncMachinesService,
  UserDataSyncMachinesService,
  InstantiationType.Delayed
)
class UserDataSyncResourceProviderService implements IUserDataSyncResourceProviderService {
  _serviceBrand: undefined
  @Unsupported
  getRemoteSyncedProfiles: IUserDataSyncResourceProviderService['getRemoteSyncedProfiles'] =
    unsupported
  @Unsupported
  getLocalSyncedProfiles: IUserDataSyncResourceProviderService['getLocalSyncedProfiles'] =
    unsupported
  @Unsupported
  getRemoteSyncResourceHandles: IUserDataSyncResourceProviderService['getRemoteSyncResourceHandles'] =
    unsupported
  @Unsupported
  getLocalSyncResourceHandles: IUserDataSyncResourceProviderService['getLocalSyncResourceHandles'] =
    unsupported
  @Unsupported
  getAssociatedResources: IUserDataSyncResourceProviderService['getAssociatedResources'] =
    unsupported
  @Unsupported
  getMachineId: IUserDataSyncResourceProviderService['getMachineId'] = unsupported
  @Unsupported
  getLocalSyncedMachines: IUserDataSyncResourceProviderService['getLocalSyncedMachines'] =
    unsupported
  @Unsupported
  resolveContent: IUserDataSyncResourceProviderService['resolveContent'] = unsupported
  @Unsupported
  resolveUserDataSyncResource: IUserDataSyncResourceProviderService['resolveUserDataSyncResource'] =
    unsupported
}
registerSingleton(
  IUserDataSyncResourceProviderService,
  UserDataSyncResourceProviderService,
  InstantiationType.Delayed
)
class UserDataSyncLocalStoreService implements IUserDataSyncLocalStoreService {
  _serviceBrand: undefined
  @Unsupported
  writeResource: IUserDataSyncLocalStoreService['writeResource'] = unsupported
  @Unsupported
  getAllResourceRefs: IUserDataSyncLocalStoreService['getAllResourceRefs'] = unsupported
  @Unsupported
  resolveResourceContent: IUserDataSyncLocalStoreService['resolveResourceContent'] = unsupported
}
registerSingleton(
  IUserDataSyncLocalStoreService,
  UserDataSyncLocalStoreService,
  InstantiationType.Delayed
)
class UserDataSyncUtilService implements IUserDataSyncUtilService {
  _serviceBrand: undefined
  resolveDefaultCoreIgnoredSettings: IUserDataSyncUtilService['resolveDefaultCoreIgnoredSettings'] =
    async () => []
  @Unsupported
  resolveUserBindings: IUserDataSyncUtilService['resolveUserBindings'] = unsupported
  @Unsupported
  resolveFormattingOptions: IUserDataSyncUtilService['resolveFormattingOptions'] = unsupported
}
registerSingleton(IUserDataSyncUtilService, UserDataSyncUtilService, InstantiationType.Delayed)
class UserDataProfileManagementService implements IUserDataProfileManagementService {
  _serviceBrand: undefined
  @Unsupported
  getDefaultProfileToUse: IUserDataProfileManagementService['getDefaultProfileToUse'] = unsupported
  @Unsupported
  createProfile: IUserDataProfileManagementService['createProfile'] = unsupported
  @Unsupported
  createAndEnterProfile: IUserDataProfileManagementService['createAndEnterProfile'] = unsupported
  @Unsupported
  createAndEnterTransientProfile: IUserDataProfileManagementService['createAndEnterTransientProfile'] =
    unsupported
  @Unsupported
  removeProfile: IUserDataProfileManagementService['removeProfile'] = unsupported
  @Unsupported
  updateProfile: IUserDataProfileManagementService['updateProfile'] = unsupported
  @Unsupported
  switchProfile: IUserDataProfileManagementService['switchProfile'] = unsupported
  @Unsupported
  getBuiltinProfileTemplates: IUserDataProfileManagementService['getBuiltinProfileTemplates'] =
    unsupported
}
registerSingleton(
  IUserDataProfileManagementService,
  UserDataProfileManagementService,
  InstantiationType.Delayed
)
class WorkingCopyHistoryService implements IWorkingCopyHistoryService {
  _serviceBrand: undefined
  onDidAddEntry: IWorkingCopyHistoryService['onDidAddEntry'] = Event.None
  onDidChangeEntry: IWorkingCopyHistoryService['onDidChangeEntry'] = Event.None
  onDidReplaceEntry: IWorkingCopyHistoryService['onDidReplaceEntry'] = Event.None
  onDidRemoveEntry: IWorkingCopyHistoryService['onDidRemoveEntry'] = Event.None
  onDidMoveEntries: IWorkingCopyHistoryService['onDidMoveEntries'] = Event.None
  onDidRemoveEntries: IWorkingCopyHistoryService['onDidRemoveEntries'] = Event.None
  @Unsupported
  addEntry: IWorkingCopyHistoryService['addEntry'] = unsupported
  @Unsupported
  updateEntry: IWorkingCopyHistoryService['updateEntry'] = unsupported
  @Unsupported
  removeEntry: IWorkingCopyHistoryService['removeEntry'] = unsupported
  @Unsupported
  moveEntries: IWorkingCopyHistoryService['moveEntries'] = unsupported
  getEntries: IWorkingCopyHistoryService['getEntries'] = async () => []
  getAll: IWorkingCopyHistoryService['getAll'] = async () => []
  @Unsupported
  removeAll: IWorkingCopyHistoryService['removeAll'] = unsupported
}
registerSingleton(IWorkingCopyHistoryService, WorkingCopyHistoryService, InstantiationType.Delayed)
class NotebookDocumentService implements INotebookDocumentService {
  _serviceBrand: undefined
  getNotebook: INotebookDocumentService['getNotebook'] = () => undefined
  @Unsupported
  addNotebookDocument: INotebookDocumentService['addNotebookDocument'] = unsupported
  @Unsupported
  removeNotebookDocument: INotebookDocumentService['removeNotebookDocument'] = unsupported
}
registerSingleton(INotebookDocumentService, NotebookDocumentService, InstantiationType.Delayed)
class DebugVisualizerService implements IDebugVisualizerService {
  _serviceBrand: undefined
  registerTree: IDebugVisualizerService['registerTree'] = () => Disposable.None
  @Unsupported
  getVisualizedNodeFor: IDebugVisualizerService['getVisualizedNodeFor'] = unsupported
  @Unsupported
  getVisualizedChildren: IDebugVisualizerService['getVisualizedChildren'] = unsupported
  @Unsupported
  editTreeItem: IDebugVisualizerService['editTreeItem'] = unsupported
  @Unsupported
  getApplicableFor: IDebugVisualizerService['getApplicableFor'] = unsupported
  register: IDebugVisualizerService['register'] = () => Disposable.None
}
registerSingleton(IDebugVisualizerService, DebugVisualizerService, InstantiationType.Delayed)
class EditSessionsLogService implements IEditSessionsLogService {
  _serviceBrand: undefined
  onDidChangeLogLevel: IEditSessionsLogService['onDidChangeLogLevel'] = Event.None
  @Unsupported
  getLevel: IEditSessionsLogService['getLevel'] = unsupported
  @Unsupported
  setLevel: IEditSessionsLogService['setLevel'] = unsupported
  @Unsupported
  trace: IEditSessionsLogService['trace'] = unsupported
  @Unsupported
  debug: IEditSessionsLogService['debug'] = unsupported
  @Unsupported
  info: IEditSessionsLogService['info'] = unsupported
  @Unsupported
  warn: IEditSessionsLogService['warn'] = unsupported
  @Unsupported
  error: IEditSessionsLogService['error'] = unsupported
  @Unsupported
  flush: IEditSessionsLogService['flush'] = unsupported
  @Unsupported
  dispose: IEditSessionsLogService['dispose'] = unsupported
}
registerSingleton(IEditSessionsLogService, EditSessionsLogService, InstantiationType.Delayed)
class EditSessionsWorkbenchService implements IEditSessionsStorageService {
  _serviceBrand: undefined
  SIZE_LIMIT: IEditSessionsStorageService['SIZE_LIMIT'] = 0
  isSignedIn: IEditSessionsStorageService['isSignedIn'] = false
  onDidSignIn: IEditSessionsStorageService['onDidSignIn'] = Event.None
  onDidSignOut: IEditSessionsStorageService['onDidSignOut'] = Event.None
  storeClient: IEditSessionsStorageService['storeClient'] = undefined
  lastReadResources: IEditSessionsStorageService['lastReadResources'] = new Map<
    SyncResource,
    {
      ref: string
      content: string
    }
  >()
  lastWrittenResources: IEditSessionsStorageService['lastWrittenResources'] = new Map<
    SyncResource,
    {
      ref: string
      content: string
    }
  >()
  @Unsupported
  initialize: IEditSessionsStorageService['initialize'] = unsupported
  @Unsupported
  read: IEditSessionsStorageService['read'] = unsupported
  @Unsupported
  write: IEditSessionsStorageService['write'] = unsupported
  @Unsupported
  delete: IEditSessionsStorageService['delete'] = unsupported
  @Unsupported
  list: IEditSessionsStorageService['list'] = unsupported
  @Unsupported
  getMachineById: IEditSessionsStorageService['getMachineById'] = unsupported
}
registerSingleton(
  IEditSessionsStorageService,
  EditSessionsWorkbenchService,
  InstantiationType.Delayed
)
class MultiDiffSourceResolverService implements IMultiDiffSourceResolverService {
  _serviceBrand: undefined
  registerResolver: IMultiDiffSourceResolverService['registerResolver'] = () => Disposable.None
  resolve: IMultiDiffSourceResolverService['resolve'] = async () => undefined
}
registerSingleton(
  IMultiDiffSourceResolverService,
  MultiDiffSourceResolverService,
  InstantiationType.Delayed
)
registerSingleton(IWorkspaceTagsService, NoOpWorkspaceTagsService, InstantiationType.Delayed)
class ExtensionFeaturesManagementService implements IExtensionFeaturesManagementService {
  _serviceBrand: undefined
  getAllAccessDataForExtension: IExtensionFeaturesManagementService['getAllAccessDataForExtension'] =
    () => new Map()
  onDidChangeEnablement: IExtensionFeaturesManagementService['onDidChangeEnablement'] = Event.None
  isEnabled: IExtensionFeaturesManagementService['isEnabled'] = () => true
  @Unsupported
  setEnablement: IExtensionFeaturesManagementService['setEnablement'] = unsupported
  @Unsupported
  getEnablementData: IExtensionFeaturesManagementService['getEnablementData'] = unsupported
  @Unsupported
  getAccess: IExtensionFeaturesManagementService['getAccess'] = unsupported
  onDidChangeAccessData: IExtensionFeaturesManagementService['onDidChangeAccessData'] = Event.None
  getAccessData: IExtensionFeaturesManagementService['getAccessData'] = () => undefined
  @Unsupported
  setStatus: IExtensionFeaturesManagementService['setStatus'] = unsupported
}
registerSingleton(
  IExtensionFeaturesManagementService,
  ExtensionFeaturesManagementService,
  InstantiationType.Delayed
)
class EditorPaneService implements IEditorPaneService {
  _serviceBrand: undefined
  onWillInstantiateEditorPane: IEditorPaneService['onWillInstantiateEditorPane'] = Event.None
  didInstantiateEditorPane: IEditorPaneService['didInstantiateEditorPane'] = () => false
}
registerSingleton(IEditorPaneService, EditorPaneService, InstantiationType.Delayed)
class WorkspaceIdentityService implements IWorkspaceIdentityService {
  _serviceBrand: undefined
  @Unsupported
  matches: IWorkspaceIdentityService['matches'] = unsupported
  @Unsupported
  getWorkspaceStateFolders: IWorkspaceIdentityService['getWorkspaceStateFolders'] = unsupported
}
registerSingleton(IWorkspaceIdentityService, WorkspaceIdentityService, InstantiationType.Delayed)
class DefaultLogLevelsService implements IDefaultLogLevelsService {
  _serviceBrand: undefined
  onDidChangeDefaultLogLevels: IDefaultLogLevelsService['onDidChangeDefaultLogLevels'] = Event.None
  getDefaultLogLevel: IDefaultLogLevelsService['getDefaultLogLevel'] = () => LogLevel.Off
  @Unsupported
  setDefaultLogLevel: IDefaultLogLevelsService['setDefaultLogLevel'] = unsupported
  defaultLogLevels: IDefaultLogLevelsService['defaultLogLevels'] = {
    default: LogLevel.Off,
    extensions: []
  }
}
registerSingleton(IDefaultLogLevelsService, DefaultLogLevelsService, InstantiationType.Delayed)
class CustomEditorLabelService implements ICustomEditorLabelService {
  _serviceBrand: undefined
  onDidChange: ICustomEditorLabelService['onDidChange'] = Event.None
  getName: ICustomEditorLabelService['getName'] = () => undefined
}
registerSingleton(ICustomEditorLabelService, CustomEditorLabelService, InstantiationType.Delayed)
class TroubleshootIssueService implements ITroubleshootIssueService {
  _serviceBrand: undefined
  isActive: ITroubleshootIssueService['isActive'] = () => false
  @Unsupported
  start: ITroubleshootIssueService['start'] = unsupported
  @Unsupported
  resume: ITroubleshootIssueService['resume'] = unsupported
  @Unsupported
  stop: ITroubleshootIssueService['stop'] = unsupported
}
registerSingleton(ITroubleshootIssueService, TroubleshootIssueService, InstantiationType.Delayed)
class IntegrityService implements IIntegrityService {
  _serviceBrand: undefined
  isPure: IIntegrityService['isPure'] = async (): Promise<IntegrityTestResult> => {
    return {
      isPure: false,
      proof: []
    }
  }
}
registerSingleton(IIntegrityService, IntegrityService, InstantiationType.Delayed)
class TrustedDomainService implements ITrustedDomainService {
  _serviceBrand: undefined
  onDidChangeTrustedDomains: ITrustedDomainService['onDidChangeTrustedDomains'] = Event.None
  isValid: ITrustedDomainService['isValid'] = (): boolean => {
    return false
  }
  trustedDomains: ITrustedDomainService['trustedDomains'] = []
}
registerSingleton(ITrustedDomainService, TrustedDomainService, InstantiationType.Delayed)

class FakeKeybindingContextKey<
  T extends ContextKeyValue = ContextKeyValue
> implements IContextKey<T> {
  private _defaultValue: T | undefined
  private _value: T | undefined

  constructor(defaultValue: T | undefined) {
    this._defaultValue = defaultValue
    this._value = this._defaultValue
  }

  public set(value: T | undefined): void {
    this._value = value
  }

  public reset(): void {
    this._value = this._defaultValue
  }

  public get(): T | undefined {
    return this._value
  }
}

class FakeContextKeyService implements IContextKeyService, IScopedContextKeyService {
  dispose: IScopedContextKeyService['dispose'] = () => {}

  public _serviceBrand: undefined
  private _keys = new Map<string, IContextKey>()

  public createKey: IContextKeyService['createKey'] = <T extends ContextKeyValue = ContextKeyValue>(
    key: string,
    defaultValue: T | undefined
  ): IContextKey<T> => {
    const ret = new FakeKeybindingContextKey(defaultValue)
    this._keys.set(key, ret)
    return ret
  }
  public contextMatchesRules: IContextKeyService['contextMatchesRules'] = () => false
  public onDidChangeContext: IContextKeyService['onDidChangeContext'] = Event.None
  public bufferChangeEvents: IContextKeyService['bufferChangeEvents'] = (callback: () => void) => {
    callback()
  }
  public getContextKeyValue: IContextKeyService['getContextKeyValue'] = <T>(key: string) => {
    const value = this._keys.get(key)
    if (value) {
      return value.get() as T
    }
    return undefined
  }
  public getContext: IContextKeyService['getContext'] = () => ({ getValue: () => undefined })
  public createScoped: IContextKeyService['createScoped'] = () => this
  public createOverlay: IContextKeyService['createOverlay'] = () => this
  updateParent: IContextKeyService['updateParent'] = () => {}
}

class LanguageModelToolsService implements ILanguageModelToolsService {
  @Unsupported
  createFullReferenceNameResolver: ILanguageModelToolsService['createFullReferenceNameResolver'] =
    unsupported
  _serviceBrand: undefined
  getTool: ILanguageModelToolsService['getTool'] = () => undefined
  getToolByName: ILanguageModelToolsService['getToolByName'] = () => undefined
  onDidChangeTools: ILanguageModelToolsService['onDidChangeTools'] = Event.None
  registerToolData: ILanguageModelToolsService['registerToolData'] = () => Disposable.None
  registerToolImplementation: ILanguageModelToolsService['registerToolImplementation'] = () =>
    Disposable.None
  registerTool: ILanguageModelToolsService['registerTool'] = () => Disposable.None
  getTools: ILanguageModelToolsService['getTools'] = () => []
  @Unsupported
  invokeTool: ILanguageModelToolsService['invokeTool'] = unsupported
  @Unsupported
  cancelToolCallsForRequest: ILanguageModelToolsService['cancelToolCallsForRequest'] = unsupported
  getToolSetByName: ILanguageModelToolsService['getToolSetByName'] = () => undefined
  @Unsupported
  createToolSet: ILanguageModelToolsService['createToolSet'] = unsupported
  toolSets: ILanguageModelToolsService['toolSets'] = constObservable([])

  @Unsupported
  toToolAndToolSetEnablementMap: ILanguageModelToolsService['toToolAndToolSetEnablementMap'] =
    unsupported

  getToolSet: ILanguageModelToolsService['getToolSet'] = () => undefined

  toToolReferences: ILanguageModelToolsService['toToolReferences'] = () => []

  onDidPrepareToolCallBecomeUnresponsive: ILanguageModelToolsService['onDidPrepareToolCallBecomeUnresponsive'] =
    Event.None
  @Unsupported
  flushToolUpdates: ILanguageModelToolsService['flushToolUpdates'] = unsupported

  vscodeToolSet: ILanguageModelToolsService['vscodeToolSet'] = new ToolSet(
    'vscode',
    VSCodeToolReference.vscode,
    Codicon.tools,
    ToolDataSource.Internal,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    new FakeContextKeyService()
  )

  executeToolSet: ILanguageModelToolsService['executeToolSet'] = new ToolSet(
    'execute',
    VSCodeToolReference.vscode,
    Codicon.terminal,
    ToolDataSource.Internal,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    new FakeContextKeyService()
  )
  readToolSet: ILanguageModelToolsService['readToolSet'] = new ToolSet(
    'read',
    VSCodeToolReference.vscode,
    Codicon.eye,
    ToolDataSource.Internal,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    new FakeContextKeyService()
  )
  agentToolSet: ILanguageModelToolsService['agentToolSet'] = new ToolSet(
    'read',
    VSCodeToolReference.vscode,
    Codicon.eye,
    ToolDataSource.Internal,
    undefined,
    undefined,
    undefined,
    undefined,
    undefined,
    new FakeContextKeyService()
  )

  getFullReferenceNames: ILanguageModelToolsService['getFullReferenceNames'] = () => []

  getFullReferenceName: ILanguageModelToolsService['getFullReferenceName'] = (tool) =>
    'displayName' in tool ? tool.displayName : tool.referenceName
  getFullReferenceNameMap: ILanguageModelToolsService['getFullReferenceNameMap'] = () => new Map()

  getToolByFullReferenceName: ILanguageModelToolsService['getToolByFullReferenceName'] = () =>
    undefined
  getDeprecatedFullReferenceNames: ILanguageModelToolsService['getDeprecatedFullReferenceNames'] =
    () => new Map()
  toFullReferenceNames: ILanguageModelToolsService['toFullReferenceNames'] = () => []

  onDidInvokeTool: ILanguageModelToolsService['onDidInvokeTool'] = Event.None
  observeTools: ILanguageModelToolsService['observeTools'] = () => constObservable([])

  getAllToolsIncludingDisabled: ILanguageModelToolsService['getAllToolsIncludingDisabled'] =
    () => []
  beginToolCall: ILanguageModelToolsService['beginToolCall'] = () => undefined
  @Unsupported
  updateToolStream: ILanguageModelToolsService['updateToolStream'] = unsupported
  getToolSetsForModel: ILanguageModelToolsService['getToolSetsForModel'] = () => []
}
registerSingleton(ILanguageModelToolsService, LanguageModelToolsService, InstantiationType.Delayed)

class NullToolResultCompressor implements IToolResultCompressor {
  _serviceBrand: undefined
  registerFilter: IToolResultCompressor['registerFilter'] = () => {}
  maybeCompress: IToolResultCompressor['maybeCompress'] = () => undefined
  registerCache: IToolResultCompressor['registerCache'] = () => {}
}

registerSingleton(IToolResultCompressor, NullToolResultCompressor, InstantiationType.Delayed)

class IssueFormService implements IIssueFormService {
  @Unsupported
  createGitHubIssue: IIssueFormService['createGitHubIssue'] = unsupported
  _serviceBrand: undefined
  searchGitHubIssues: IIssueFormService['searchGitHubIssues'] = async () => []
  @Unsupported
  openReporter: IIssueFormService['openReporter'] = unsupported
  @Unsupported
  reloadWithExtensionsDisabled: IIssueFormService['reloadWithExtensionsDisabled'] = unsupported
  @Unsupported
  showConfirmCloseDialog: IIssueFormService['showConfirmCloseDialog'] = unsupported
  @Unsupported
  showClipboardDialog: IIssueFormService['showClipboardDialog'] = unsupported
  @Unsupported
  sendReporterMenu: IIssueFormService['sendReporterMenu'] = unsupported
  @Unsupported
  closeReporter: IIssueFormService['closeReporter'] = unsupported
  @Unsupported
  submitIssue: IIssueFormService['submitIssue'] = unsupported
}
registerSingleton(IIssueFormService, IssueFormService, InstantiationType.Delayed)
class CodeMapperService implements ICodeMapperService {
  _serviceBrand: undefined
  providers: ICodeMapperService['providers'] = []
  registerCodeMapperProvider: ICodeMapperService['registerCodeMapperProvider'] = () =>
    Disposable.None
  mapCode: ICodeMapperService['mapCode'] = async () => undefined
}
registerSingleton(ICodeMapperService, CodeMapperService, InstantiationType.Delayed)
class ChatEditingService implements IChatEditingService {
  _serviceBrand: undefined
  editingSessionsObs: IChatEditingService['editingSessionsObs'] = constObservable([])
  getEditingSession: IChatEditingService['getEditingSession'] = () => undefined
  @Unsupported
  startOrContinueGlobalEditingSession: IChatEditingService['startOrContinueGlobalEditingSession'] =
    unsupported
  @Unsupported
  createEditingSession: IChatEditingService['createEditingSession'] = unsupported
  registerEditReviewSession: IChatEditingService['registerEditReviewSession'] = () =>
    Disposable.None
  @Unsupported
  transferEditingSession: IChatEditingService['transferEditingSession'] = unsupported
  @Unsupported
  registerEditingSessionProvider: IChatEditingService['registerEditingSessionProvider'] =
    unsupported
}
registerSingleton(IChatEditingService, ChatEditingService, InstantiationType.Delayed)
class ActionViewItemService implements IActionViewItemService {
  _serviceBrand: undefined
  onDidChange: IActionViewItemService['onDidChange'] = Event.None
  register: IActionViewItemService['register'] = () => Disposable.None
  lookUp: IActionViewItemService['lookUp'] = () => undefined
}
registerSingleton(IActionViewItemService, ActionViewItemService, InstantiationType.Delayed)
class LanguageModelIgnoredFilesService implements ILanguageModelIgnoredFilesService {
  _serviceBrand: undefined
  fileIsIgnored: ILanguageModelIgnoredFilesService['fileIsIgnored'] = async () => false
  registerIgnoredFileProvider: ILanguageModelIgnoredFilesService['registerIgnoredFileProvider'] =
    () => Disposable.None
}
registerSingleton(
  ILanguageModelIgnoredFilesService,
  LanguageModelIgnoredFilesService,
  InstantiationType.Delayed
)
class AllowedExtensionsService implements IAllowedExtensionsService {
  _serviceBrand: undefined
  allowedExtensionsConfigValue: AllowedExtensionsConfigValueType | undefined
  onDidChangeAllowedExtensionsConfigValue: IAllowedExtensionsService['onDidChangeAllowedExtensionsConfigValue'] =
    Event.None
  isAllowed: IAllowedExtensionsService['isAllowed'] = (): true => true
}
registerSingleton(IAllowedExtensionsService, AllowedExtensionsService, InstantiationType.Delayed)
class ChatTransferService implements IChatTransferService {
  _serviceBrand: undefined
  @Unsupported
  checkAndSetTransferredWorkspaceTrust: IChatTransferService['checkAndSetTransferredWorkspaceTrust'] =
    unsupported
  @Unsupported
  addWorkspaceToTransferred: IChatTransferService['addWorkspaceToTransferred'] = unsupported
}
registerSingleton(IChatTransferService, ChatTransferService, InstantiationType.Delayed)
class ChatStatusItemService implements IChatStatusItemService {
  _serviceBrand: undefined
  onDidChange: IChatStatusItemService['onDidChange'] = Event.None
  @Unsupported
  setOrUpdateEntry: IChatStatusItemService['setOrUpdateEntry'] = unsupported
  @Unsupported
  deleteEntry: IChatStatusItemService['deleteEntry'] = unsupported
  @Unsupported
  getEntries: IChatStatusItemService['getEntries'] = unsupported
}
registerSingleton(IChatStatusItemService, ChatStatusItemService, InstantiationType.Delayed)
class NotebookOriginalCellModelFactory implements INotebookOriginalCellModelFactory {
  _serviceBrand: undefined
  @Unsupported
  getOrCreate: INotebookOriginalCellModelFactory['getOrCreate'] = unsupported
}
registerSingleton(
  INotebookOriginalCellModelFactory,
  NotebookOriginalCellModelFactory,
  InstantiationType.Delayed
)
class NotebookOriginalModelReferenceFactory implements INotebookOriginalModelReferenceFactory {
  _serviceBrand: undefined
  @Unsupported
  getOrCreate: INotebookOriginalModelReferenceFactory['getOrCreate'] = unsupported
}
registerSingleton(
  INotebookOriginalModelReferenceFactory,
  NotebookOriginalModelReferenceFactory,
  InstantiationType.Delayed
)

class NotebookCellOutlineDataSourceFactory implements INotebookCellOutlineDataSourceFactory {
  _serviceBrand: undefined
  @Unsupported
  getOrCreate: INotebookCellOutlineDataSourceFactory['getOrCreate'] = unsupported
}
registerSingleton(
  INotebookCellOutlineDataSourceFactory,
  NotebookCellOutlineDataSourceFactory,
  InstantiationType.Delayed
)

class NotebookOutlineEntryFactory implements INotebookOutlineEntryFactory {
  _serviceBrand: undefined
  getOutlineEntries = () => []
  @Unsupported
  cacheSymbols: INotebookOutlineEntryFactory['cacheSymbols'] = unsupported
}
registerSingleton(
  INotebookOutlineEntryFactory,
  NotebookOutlineEntryFactory,
  InstantiationType.Delayed
)

class QuickDiffModelService implements IQuickDiffModelService {
  _serviceBrand: undefined
  createQuickDiffModelReference: IQuickDiffModelService['createQuickDiffModelReference'] = () =>
    undefined
}
registerSingleton(IQuickDiffModelService, QuickDiffModelService, InstantiationType.Delayed)
class TerminalCompletionService implements ITerminalCompletionService {
  _serviceBrand: undefined
  onDidChangeProviders: ITerminalCompletionService['onDidChangeProviders'] = Event.None
  @Unsupported
  get providers(): ITerminalCompletionService['providers'] {
    return unsupported()
  }
  registerTerminalCompletionProvider: ITerminalCompletionService['registerTerminalCompletionProvider'] =
    () => Disposable.None
  @Unsupported
  provideCompletions: ITerminalCompletionService['provideCompletions'] = unsupported
}
registerSingleton(ITerminalCompletionService, TerminalCompletionService, InstantiationType.Delayed)
class TerminalEditingService implements ITerminalEditingService {
  _serviceBrand: undefined
  getEditableData: ITerminalEditingService['getEditableData'] = () => undefined
  @Unsupported
  setEditable: ITerminalEditingService['setEditable'] = unsupported
  isEditable: ITerminalEditingService['isEditable'] = () => false
  getEditingTerminal: ITerminalEditingService['getEditingTerminal'] = () => undefined
  @Unsupported
  setEditingTerminal: ITerminalEditingService['setEditingTerminal'] = unsupported
}
registerSingleton(ITerminalEditingService, TerminalEditingService, InstantiationType.Delayed)

class ChatEntitlementsService implements IChatEntitlementService {
  _serviceBrand: undefined
  clientByokEnabled: IChatEntitlementService['clientByokEnabled'] = false
  organisations: IChatEntitlementService['organisations'] = undefined
  isInternal: IChatEntitlementService['isInternal'] = false
  sku: IChatEntitlementService['sku'] = undefined
  onDidChangeEntitlement: IChatEntitlementService['onDidChangeEntitlement'] = Event.None
  onDidChangeQuotaExceeded: IChatEntitlementService['onDidChangeQuotaExceeded'] = Event.None
  onDidChangeQuotaRemaining: IChatEntitlementService['onDidChangeQuotaRemaining'] = Event.None
  onDidChangeSentiment: IChatEntitlementService['onDidChangeSentiment'] = Event.None

  entitlement: IChatEntitlementService['entitlement'] = ChatEntitlement.Unknown
  quotas: IChatEntitlementService['quotas'] = {}
  sentiment: IChatEntitlementService['sentiment'] = {
    installed: false,
    hidden: true,
    disabled: true,
    untrusted: false,
    later: false,
    registered: false
  }

  @Unsupported
  update: IChatEntitlementService['update'] = unsupported

  entitlementObs: IChatEntitlementService['entitlementObs'] = constObservable(this.entitlement)
  sentimentObs: IChatEntitlementService['sentimentObs'] = constObservable(this.sentiment)
  onDidChangeAnonymous: IChatEntitlementService['onDidChangeAnonymous'] = Event.None
  anonymous: IChatEntitlementService['anonymous'] = false
  anonymousObs: IChatEntitlementService['anonymousObs'] = constObservable(false)

  copilotTrackingId: IChatEntitlementService['copilotTrackingId'] = undefined
  markAnonymousRateLimited: IChatEntitlementService['markAnonymousRateLimited'] = () => {}
  markSetupCompleted: IChatEntitlementService['markSetupCompleted'] = () => {}
  acceptQuotas: IChatEntitlementService['acceptQuotas'] = () => {}
  clearQuotas: IChatEntitlementService['clearQuotas'] = () => {}
  setForceHidden: IChatEntitlementService['setForceHidden'] = () => {}
  hasByokModels = false
  onDidChangeUsageBasedBilling = Event.None
}
registerSingleton(IChatEntitlementService, ChatEntitlementsService, InstantiationType.Eager)
class PromptsService implements IPromptsService {
  _serviceBrand: undefined
  onDidChangeInstructions: IPromptsService['onDidChangeInstructions'] = Event.None
  onDidChangeAgentInstructions: IPromptsService['onDidChangeAgentInstructions'] = Event.None
  onDidChangeSkills: IPromptsService['onDidChangeSkills'] = Event.None
  listPromptFiles: IPromptsService['listPromptFiles'] = async () => []
  getSourceFolders: IPromptsService['getSourceFolders'] = async () => []
  hasPromptSlashCommand: IPromptsService['hasPromptSlashCommand'] = () => false
  dispose: IPromptsService['dispose'] = (): void => {}
  resolvePromptSlashCommand: IPromptsService['resolvePromptSlashCommand'] = async () => undefined
  @Unsupported
  getParsedPromptFile: IPromptsService['getParsedPromptFile'] = unsupported
  listPromptFilesForStorage: IPromptsService['listPromptFilesForStorage'] = async () => []
  @Unsupported
  parseNew: IPromptsService['parseNew'] = unsupported
  registerContributedFile: IPromptsService['registerContributedFile'] = () => Disposable.None
  @Unsupported
  getPromptLocationLabel: IPromptsService['getPromptLocationLabel'] = unsupported

  getHooks: IPromptsService['getHooks'] = async () => undefined

  onDidChangeCustomAgents: IPromptsService['onDidChangeCustomAgents'] = Event.None
  getCustomAgents: IPromptsService['getCustomAgents'] = async () => []
  listNestedAgentMDs: IPromptsService['listNestedAgentMDs'] = async () => []
  listAgentInstructions: IPromptsService['listAgentInstructions'] = async () => []
  getVoiceInstructions: IPromptsService['getVoiceInstructions'] = async () => undefined
  getDictationInstructions: IPromptsService['getDictationInstructions'] = async () => undefined
  getAgentFileURIFromModeFile: IPromptsService['getAgentFileURIFromModeFile'] = () => undefined
  getDisabledPromptFiles: IPromptsService['getDisabledPromptFiles'] = () => new ResourceSet()
  @Unsupported
  setDisabledPromptFiles: IPromptsService['setDisabledPromptFiles'] = unsupported

  isValidSlashCommandName: IPromptsService['isValidSlashCommandName'] = () => false
  onDidChangeSlashCommands: IPromptsService['onDidChangeSlashCommands'] = Event.None
  getPromptSlashCommands: IPromptsService['getPromptSlashCommands'] = async () => []

  @Unsupported
  getPromptSlashCommandName: IPromptsService['getPromptSlashCommandName'] = unsupported
  findAgentSkills: IPromptsService['findAgentSkills'] = async () => undefined

  getResolvedSourceFolders: IPromptsService['getResolvedSourceFolders'] = async () => []

  registerPromptFileProvider: IPromptsService['registerPromptFileProvider'] = () => Disposable.None

  getInstructionFiles: IPromptsService['getInstructionFiles'] = async () => []

  onDidChangeHooks: IPromptsService['onDidChangeHooks'] = Event.None
  @Unsupported
  getDiscoveryInfo: IPromptsService['getDiscoveryInfo'] = unsupported
}
registerSingleton(IPromptsService, PromptsService, InstantiationType.Eager)

class McpRegistry implements IMcpRegistry {
  _serviceBrand: undefined
  onDidChangeInputs: IMcpRegistry['onDidChangeInputs'] = Event.None
  collections: IMcpRegistry['collections'] = constObservable([])
  lazyCollectionState: IMcpRegistry['lazyCollectionState'] = constObservable({
    collections: [],
    state: LazyCollectionState.AllKnown
  })
  delegates: IMcpRegistry['delegates'] = constObservable([])
  discoverCollections: IMcpRegistry['discoverCollections'] = async () => []
  registerCollection: IMcpRegistry['registerCollection'] = () => Disposable.None
  @Unsupported
  clearSavedInputs: IMcpRegistry['clearSavedInputs'] = unsupported
  @Unsupported
  editSavedInput: IMcpRegistry['editSavedInput'] = unsupported
  getSavedInputs: IMcpRegistry['getSavedInputs'] = async () => ({})
  resolveConnection: IMcpRegistry['resolveConnection'] = async () => undefined
  registerDelegate: IMcpRegistry['registerDelegate'] = (): IDisposable => {
    return Disposable.None
  }
  @Unsupported
  setSavedInput: IMcpRegistry['setSavedInput'] = unsupported
  getServerDefinition: IMcpRegistry['getServerDefinition'] = () =>
    constObservable({
      server: undefined,
      collection: undefined
    })
}
registerSingleton(IMcpRegistry, McpRegistry, InstantiationType.Eager)
class McpService implements IMcpService {
  _serviceBrand: undefined
  @Unsupported
  get servers(): IMcpService['servers'] {
    return unsupported()
  }
  @Unsupported
  get lazyCollectionState(): IMcpService['lazyCollectionState'] {
    return unsupported()
  }
  @Unsupported
  resetCaches: IMcpService['resetCaches'] = unsupported
  @Unsupported
  activateCollections: IMcpService['activateCollections'] = unsupported
  @Unsupported
  resetTrust: IMcpService['resetTrust'] = unsupported
  @Unsupported
  autostart: IMcpService['autostart'] = unsupported
  @Unsupported
  cancelAutostart: IMcpService['cancelAutostart'] = unsupported
  @Unsupported
  get enablementModel(): IMcpService['enablementModel'] {
    return unsupported()
  }
}
registerSingleton(IMcpService, McpService, InstantiationType.Eager)
class ExtensionGalleryManifestService implements IExtensionGalleryManifestService {
  _serviceBrand: undefined
  onDidChangeExtensionGalleryManifest: IExtensionGalleryManifestService['onDidChangeExtensionGalleryManifest'] =
    Event.None
  onDidChangeExtensionGalleryManifestStatus: IExtensionGalleryManifestService['onDidChangeExtensionGalleryManifestStatus'] =
    Event.None
  getExtensionGalleryManifest: IExtensionGalleryManifestService['getExtensionGalleryManifest'] =
    async () => null
  getAccessToken: IExtensionGalleryManifestService['getAccessToken'] = async () => undefined

  @Unsupported
  get extensionGalleryManifestStatus(): IExtensionGalleryManifestService['extensionGalleryManifestStatus'] {
    return unsupported()
  }
}
registerSingleton(
  IExtensionGalleryManifestService,
  ExtensionGalleryManifestService,
  InstantiationType.Eager
)
registerSingleton(
  IWebContentExtractorService,
  NullWebContentExtractorService,
  InstantiationType.Delayed
)
registerSingleton(
  ISharedWebContentExtractorService,
  NullSharedWebContentExtractorService,
  InstantiationType.Delayed
)

class NullDefaultAccountService extends Disposable implements IDefaultAccountService {
  declare _serviceBrand: undefined
  onDidChangePolicyData: IDefaultAccountService['onDidChangePolicyData'] = Event.None
  policyData: IDefaultAccountService['policyData'] = null
  managedSettingsFetchStatus: IDefaultAccountService['managedSettingsFetchStatus'] = null
  managedSettingsFetchedAt: IDefaultAccountService['managedSettingsFetchedAt'] = null
  managedSettingsRawResponse: IDefaultAccountService['managedSettingsRawResponse'] = undefined
  managedSettingsCompatibilityError: IDefaultAccountService['managedSettingsCompatibilityError'] =
    null
  onDidChangeManagedSettingsCompatibilityError: IDefaultAccountService['onDidChangeManagedSettingsCompatibilityError'] =
    Event.None
  @Unsupported
  get managedSettingsFreshness(): IDefaultAccountService['managedSettingsFreshness'] {
    return unsupported()
  }
  onDidChangeManagedSettingsFreshness: IDefaultAccountService['onDidChangeManagedSettingsFreshness'] =
    Event.None
  currentDefaultAccount: IDefaultAccountService['currentDefaultAccount'] = null
  @Unsupported
  getDefaultAccountAuthenticationProvider: IDefaultAccountService['getDefaultAccountAuthenticationProvider'] =
    unsupported
  setDefaultAccountProvider: IDefaultAccountService['setDefaultAccountProvider'] = () => {}
  refresh: IDefaultAccountService['refresh'] = async () => null
  @Unsupported
  signIn: IDefaultAccountService['signIn'] = unsupported

  readonly onDidChangeDefaultAccount: IDefaultAccountService['onDidChangeDefaultAccount'] =
    Event.None

  getDefaultAccount: IDefaultAccountService['getDefaultAccount'] = async () => null

  copilotTokenInfo: IDefaultAccountService['copilotTokenInfo'] = null
  onDidChangeCopilotTokenInfo: IDefaultAccountService['onDidChangeCopilotTokenInfo'] = Event.None
  signOut: IDefaultAccountService['signOut'] = async () => {}
  resolveGitHubUrl: IDefaultAccountService['resolveGitHubUrl'] = (path) => path
}
registerSingleton(IDefaultAccountService, NullDefaultAccountService, InstantiationType.Delayed)
class DynamicAuthenticationProviderStorageService implements IDynamicAuthenticationProviderStorageService {
  _serviceBrand: undefined
  getClientRegistration: IDynamicAuthenticationProviderStorageService['getClientRegistration'] =
    async () => undefined
  @Unsupported
  storeClientRegistration: IDynamicAuthenticationProviderStorageService['storeClientRegistration'] =
    unsupported

  getInteractedProviders: IDynamicAuthenticationProviderStorageService['getInteractedProviders'] =
    () => []
  removeDynamicProvider: IDynamicAuthenticationProviderStorageService['removeDynamicProvider'] =
    async () => undefined
  getSessionsForDynamicAuthProvider: IDynamicAuthenticationProviderStorageService['getSessionsForDynamicAuthProvider'] =
    async () => undefined
  setSessionsForDynamicAuthProvider: IDynamicAuthenticationProviderStorageService['setSessionsForDynamicAuthProvider'] =
    async () => undefined
  onDidChangeTokens: IDynamicAuthenticationProviderStorageService['onDidChangeTokens'] = Event.None
}
registerSingleton(
  IDynamicAuthenticationProviderStorageService,
  DynamicAuthenticationProviderStorageService,
  InstantiationType.Eager
)
class AuthenticationMcpService implements IAuthenticationMcpService {
  _serviceBrand: undefined
  onDidChangeAccountPreference: IAuthenticationMcpService['onDidChangeAccountPreference'] =
    Event.None
  getAccountPreference: IAuthenticationMcpService['getAccountPreference'] = () => undefined
  updateAccountPreference: IAuthenticationMcpService['updateAccountPreference'] = () => undefined
  removeAccountPreference: IAuthenticationMcpService['removeAccountPreference'] = () => undefined
  updateSessionPreference: IAuthenticationMcpService['updateSessionPreference'] = () => undefined
  getSessionPreference: IAuthenticationMcpService['getSessionPreference'] = () => undefined
  removeSessionPreference: IAuthenticationMcpService['removeSessionPreference'] = () => undefined
  requestSessionAccess: IAuthenticationMcpService['requestSessionAccess'] = () => undefined
  requestNewSession: IAuthenticationMcpService['requestNewSession'] = async () => undefined
  @Unsupported
  selectSession: IAuthenticationMcpService['selectSession'] = unsupported
}
registerSingleton(IAuthenticationMcpService, AuthenticationMcpService, InstantiationType.Eager)
class AuthenticationMcpAccessService implements IAuthenticationMcpAccessService {
  _serviceBrand: undefined
  onDidChangeMcpSessionAccess: IAuthenticationMcpAccessService['onDidChangeMcpSessionAccess'] =
    Event.None
  isAccessAllowed: IAuthenticationMcpAccessService['isAccessAllowed'] = () => undefined
  isAccessAllowedForUrl: IAuthenticationMcpAccessService['isAccessAllowedForUrl'] = () => undefined
  readAllowedMcpServers: IAuthenticationMcpAccessService['readAllowedMcpServers'] = () => []
  updateAllowedMcpServers: IAuthenticationMcpAccessService['updateAllowedMcpServers'] = () =>
    undefined
  removeAllowedMcpServers: IAuthenticationMcpAccessService['removeAllowedMcpServers'] = () =>
    undefined
}
registerSingleton(
  IAuthenticationMcpAccessService,
  AuthenticationMcpAccessService,
  InstantiationType.Eager
)
class AuthenticationMcpUsageService implements IAuthenticationMcpUsageService {
  _serviceBrand: undefined
  initializeUsageCache: IAuthenticationMcpUsageService['initializeUsageCache'] = async () =>
    undefined
  hasUsedAuth: IAuthenticationMcpUsageService['hasUsedAuth'] = async () => false
  readAccountUsages: IAuthenticationMcpUsageService['readAccountUsages'] = () => []
  removeAccountUsage: IAuthenticationMcpUsageService['removeAccountUsage'] = () => undefined
  addAccountUsage: IAuthenticationMcpUsageService['addAccountUsage'] = () => undefined
}
registerSingleton(
  IAuthenticationMcpUsageService,
  AuthenticationMcpUsageService,
  InstantiationType.Eager
)
class McpWorkbenchService implements IMcpWorkbenchService {
  _serviceBrand: undefined
  onChange: IMcpWorkbenchService['onChange'] = Event.None
  local: IMcpWorkbenchService['local'] = []
  whenInitialLocalMcpServersLoaded: IMcpWorkbenchService['whenInitialLocalMcpServersLoaded'] =
    Promise.resolve()
  queryLocal: IMcpWorkbenchService['queryLocal'] = async () => []
  getMcpServerFromGallery: IMcpWorkbenchService['getMcpServerFromGallery'] = async () => undefined
  resolveEditableMcpServerConfiguration: IMcpWorkbenchService['resolveEditableMcpServerConfiguration'] =
    async () => undefined
  @Unsupported
  queryGallery: IMcpWorkbenchService['queryGallery'] = unsupported
  @Unsupported
  install: IMcpWorkbenchService['install'] = unsupported
  uninstall: IMcpWorkbenchService['uninstall'] = async () => undefined
  open: IMcpWorkbenchService['open'] = async () => undefined
  onReset: IMcpWorkbenchService['onReset'] = Event.None

  @Unsupported
  getMcpConfigPath: IMcpWorkbenchService['getMcpConfigPath'] = unsupported

  getEnabledLocalMcpServers: IMcpWorkbenchService['getEnabledLocalMcpServers'] = () => []

  @Unsupported
  canInstall: IMcpWorkbenchService['canInstall'] = unsupported

  @Unsupported
  openSearch: IMcpWorkbenchService['openSearch'] = unsupported
}
registerSingleton(IMcpWorkbenchService, McpWorkbenchService, InstantiationType.Eager)
class McpGalleryService implements IMcpGalleryService {
  _serviceBrand: undefined
  isEnabled: IMcpGalleryService['isEnabled'] = () => false
  queryPage: IMcpGalleryService['queryPage'] = async () => ({ items: [], total: 0 })
  @Unsupported
  query: IMcpGalleryService['query'] = unsupported
  @Unsupported
  getReadme: IMcpGalleryService['getReadme'] = unsupported

  getMcpServersFromGallery: IMcpGalleryService['getMcpServersFromGallery'] = async () => []
  resolveMcpServersFromGallery: IMcpGalleryService['resolveMcpServersFromGallery'] = async () =>
    new Map()

  getMcpServer: IMcpGalleryService['getMcpServer'] = async () => undefined
}
registerSingleton(IMcpGalleryService, McpGalleryService, InstantiationType.Eager)
class McpSamplingService implements IMcpSamplingService {
  _serviceBrand: undefined
  @Unsupported
  sample: IMcpSamplingService['sample'] = unsupported
  hasLogs: IMcpSamplingService['hasLogs'] = () => false
  @Unsupported
  getLogText: IMcpSamplingService['getLogText'] = unsupported
  @Unsupported
  getConfig: IMcpSamplingService['getConfig'] = unsupported
  @Unsupported
  updateConfig: IMcpSamplingService['updateConfig'] = unsupported
}
registerSingleton(IMcpSamplingService, McpSamplingService, InstantiationType.Eager)

class McpResourceScannerService implements IMcpResourceScannerService {
  _serviceBrand: undefined
  @Unsupported
  scanMcpServers: IMcpResourceScannerService['scanMcpServers'] = unsupported
  @Unsupported
  addMcpServers: IMcpResourceScannerService['addMcpServers'] = unsupported
  @Unsupported
  removeMcpServers: IMcpResourceScannerService['removeMcpServers'] = unsupported
  @Unsupported
  updateSandboxConfig: IMcpResourceScannerService['updateSandboxConfig'] = unsupported
  @Unsupported
  updateMcpServer: IMcpResourceScannerService['updateMcpServer'] = unsupported
}
registerSingleton(IMcpResourceScannerService, McpResourceScannerService, InstantiationType.Eager)

class ChatContextPickService implements IChatContextPickService {
  _serviceBrand: undefined
  items: IChatContextPickService['items'] = []
  registerChatContextItem: IChatContextPickService['registerChatContextItem'] = () =>
    Disposable.None
}
registerSingleton(IChatContextPickService, ChatContextPickService, InstantiationType.Eager)
class TreeSitterThemeService implements ITreeSitterThemeService {
  _serviceBrand: undefined
  onChange: ITreeSitterThemeService['onChange'] = constObservable(undefined)
  @Unsupported
  findMetadata: ITreeSitterThemeService['findMetadata'] = unsupported
}
registerSingleton(ITreeSitterThemeService, TreeSitterThemeService, InstantiationType.Eager)
class TreeSitterLibraryService implements ITreeSitterLibraryService {
  _serviceBrand: undefined
  @Unsupported
  getParserClass: ITreeSitterLibraryService['getParserClass'] = unsupported
  supportsLanguage: ITreeSitterLibraryService['supportsLanguage'] = () => false
  getLanguage: ITreeSitterLibraryService['getLanguage'] = () => undefined
  getInjectionQueries: ITreeSitterLibraryService['getInjectionQueries'] = () => undefined
  getHighlightingQueries: ITreeSitterLibraryService['getHighlightingQueries'] = () => undefined

  getLanguagePromise: ITreeSitterLibraryService['getLanguagePromise'] = async () => undefined

  @Unsupported
  createQuery: ITreeSitterLibraryService['createQuery'] = unsupported
}
registerSingleton(ITreeSitterLibraryService, TreeSitterLibraryService, InstantiationType.Eager)

class ChatAttachmentResolveService implements IChatAttachmentResolveService {
  _serviceBrand: undefined
  @Unsupported
  resolveEditorAttachContext: IChatAttachmentResolveService['resolveEditorAttachContext'] =
    unsupported
  @Unsupported
  resolveUntitledEditorAttachContext: IChatAttachmentResolveService['resolveUntitledEditorAttachContext'] =
    unsupported
  @Unsupported
  resolveResourceAttachContext: IChatAttachmentResolveService['resolveResourceAttachContext'] =
    unsupported
  resolveBrowserViewAttachContext: IChatAttachmentResolveService['resolveBrowserViewAttachContext'] =
    async () => undefined
  @Unsupported
  resolveImageEditorAttachContext: IChatAttachmentResolveService['resolveImageEditorAttachContext'] =
    unsupported
  @Unsupported
  resolveImageAttachContext: IChatAttachmentResolveService['resolveImageAttachContext'] =
    unsupported
  @Unsupported
  resolveMarkerAttachContext: IChatAttachmentResolveService['resolveMarkerAttachContext'] =
    unsupported
  @Unsupported
  resolveSymbolsAttachContext: IChatAttachmentResolveService['resolveSymbolsAttachContext'] =
    unsupported
  @Unsupported
  resolveNotebookOutputAttachContext: IChatAttachmentResolveService['resolveNotebookOutputAttachContext'] =
    unsupported

  @Unsupported
  resolveSourceControlHistoryItemAttachContext: IChatAttachmentResolveService['resolveSourceControlHistoryItemAttachContext'] =
    unsupported

  resolveDirectoryImages: IChatAttachmentResolveService['resolveDirectoryImages'] = async () => []
}
registerSingleton(
  IChatAttachmentResolveService,
  ChatAttachmentResolveService,
  InstantiationType.Eager
)

class McpElicitationService implements IMcpElicitationService {
  _serviceBrand: undefined
  @Unsupported
  elicit: IMcpElicitationService['elicit'] = unsupported
}
registerSingleton(IMcpElicitationService, McpElicitationService, InstantiationType.Eager)

class RemoteCodingAgentsService implements IRemoteCodingAgentsService {
  _serviceBrand: undefined
  registerAgent: IRemoteCodingAgentsService['registerAgent'] = () => {}

  getRegisteredAgents: IRemoteCodingAgentsService['getRegisteredAgents'] = () => []
  getAvailableAgents: IRemoteCodingAgentsService['getAvailableAgents'] = () => []
}
registerSingleton(IRemoteCodingAgentsService, RemoteCodingAgentsService, InstantiationType.Eager)

class AuthenticationQueryService implements IAuthenticationQueryService {
  _serviceBrand: undefined
  onDidChangePreferences: IAuthenticationQueryService['onDidChangePreferences'] = Event.None
  onDidChangeAccess: IAuthenticationQueryService['onDidChangeAccess'] = Event.None
  @Unsupported
  provider: IAuthenticationQueryService['provider'] = unsupported
  @Unsupported
  extension: IAuthenticationQueryService['extension'] = unsupported
  @Unsupported
  mcpServer: IAuthenticationQueryService['mcpServer'] = unsupported
  @Unsupported
  getProviderIds: IAuthenticationQueryService['getProviderIds'] = unsupported
  @Unsupported
  clearAllData: IAuthenticationQueryService['clearAllData'] = unsupported
}
registerSingleton(IAuthenticationQueryService, AuthenticationQueryService, InstantiationType.Eager)

class WorkbenchMcpManagementService implements IWorkbenchMcpManagementService {
  _serviceBrand: undefined
  onDidInstallMcpServers: IWorkbenchMcpManagementService['onDidInstallMcpServers'] = Event.None
  onInstallMcpServerInCurrentProfile: IWorkbenchMcpManagementService['onInstallMcpServerInCurrentProfile'] =
    Event.None
  onDidInstallMcpServersInCurrentProfile: IWorkbenchMcpManagementService['onDidInstallMcpServersInCurrentProfile'] =
    Event.None
  onDidUpdateMcpServersInCurrentProfile: IWorkbenchMcpManagementService['onDidUpdateMcpServersInCurrentProfile'] =
    Event.None
  onUninstallMcpServerInCurrentProfile: IWorkbenchMcpManagementService['onUninstallMcpServerInCurrentProfile'] =
    Event.None
  onDidUninstallMcpServerInCurrentProfile: IWorkbenchMcpManagementService['onDidUninstallMcpServerInCurrentProfile'] =
    Event.None
  onDidChangeProfile: IWorkbenchMcpManagementService['onDidChangeProfile'] = Event.None
  onInstallMcpServer: IWorkbenchMcpManagementService['onInstallMcpServer'] = Event.None
  onDidUpdateMcpServers: IWorkbenchMcpManagementService['onDidUpdateMcpServers'] = Event.None
  onUninstallMcpServer: IWorkbenchMcpManagementService['onUninstallMcpServer'] = Event.None
  onDidUninstallMcpServer: IWorkbenchMcpManagementService['onDidUninstallMcpServer'] = Event.None
  getInstalled: IWorkbenchMcpManagementService['getInstalled'] = async () => []
  @Unsupported
  install: IWorkbenchMcpManagementService['install'] = unsupported
  @Unsupported
  installFromGallery: IWorkbenchMcpManagementService['installFromGallery'] = unsupported
  @Unsupported
  updateMetadata: IWorkbenchMcpManagementService['updateMetadata'] = unsupported
  @Unsupported
  uninstall: IWorkbenchMcpManagementService['uninstall'] = unsupported
  @Unsupported
  canInstall: IWorkbenchMcpManagementService['canInstall'] = unsupported
  @Unsupported
  getMcpServerConfigurationFromManifest: IWorkbenchMcpManagementService['getMcpServerConfigurationFromManifest'] =
    unsupported
}
registerSingleton(
  IWorkbenchMcpManagementService,
  WorkbenchMcpManagementService,
  InstantiationType.Eager
)

class ChatTodoListService implements IChatTodoListService {
  _serviceBrand: undefined
  @Unsupported
  setTodos: IChatTodoListService['setTodos'] = unsupported

  getTodos: IChatTodoListService['getTodos'] = () => []

  onDidUpdateTodos: IChatTodoListService['onDidUpdateTodos'] = Event.None

  @Unsupported
  migrateTodos: IChatTodoListService['migrateTodos'] = unsupported
}
registerSingleton(IChatTodoListService, ChatTodoListService, InstantiationType.Delayed)

class ChatOutputRendererService implements IChatOutputRendererService {
  _serviceBrand: undefined
  registerRenderer: IChatOutputRendererService['registerRenderer'] = () => Disposable.None

  @Unsupported
  renderOutputPart: IChatOutputRendererService['renderOutputPart'] = unsupported

  hasCodeBlockRenderer = () => false

  @Unsupported
  renderCodeBlock: IChatOutputRendererService['renderCodeBlock'] = unsupported
}
registerSingleton(IChatOutputRendererService, ChatOutputRendererService, InstantiationType.Delayed)

class ChatSessionsService implements IChatSessionsService {
  archivedSessionItems: IChatSessionsService['archivedSessionItems'] = constObservable({
    available: false,
    state: 'idle'
  })
  registerChatSessionItemArchiveProvider: IChatSessionsService['registerChatSessionItemArchiveProvider'] =
    () => Disposable.None
  acquireArchivedSessionItems: IChatSessionsService['acquireArchivedSessionItems'] = () =>
    Disposable.None
  _serviceBrand: undefined
  onDidChangeInProgress: IChatSessionsService['onDidChangeInProgress'] = Event.None
  getAllChatSessionContributions: IChatSessionsService['getAllChatSessionContributions'] = () => []
  getChatSessionHistory: IChatSessionsService['getChatSessionHistory'] = async () => []

  getInProgress: IChatSessionsService['getInProgress'] = () => []

  onDidChangeItemsProviders: IChatSessionsService['onDidChangeItemsProviders'] = Event.None
  onDidChangeSessionItems: IChatSessionsService['onDidChangeSessionItems'] = Event.None
  onDidChangeAvailability: IChatSessionsService['onDidChangeAvailability'] = Event.None
  registerChatSessionContentProvider: IChatSessionsService['registerChatSessionContentProvider'] =
    () => Disposable.None

  onDidChangeContentProviderSchemes: IChatSessionsService['onDidChangeContentProviderSchemes'] =
    Event.None

  getContentProviderSchemes: IChatSessionsService['getContentProviderSchemes'] = () => []
  canResolveChatSession: IChatSessionsService['canResolveChatSession'] = async () => false

  @Unsupported
  getOrCreateChatSession: IChatSessionsService['getOrCreateChatSession'] = unsupported
  resolveChatResponseUri: IChatSessionsService['resolveChatResponseUri'] = (
    _sessionResource,
    href
  ) => href

  getSessionOption: IChatSessionsService['getSessionOption'] = () => undefined

  setSessionOption: IChatSessionsService['setSessionOption'] = () => false

  getCapabilitiesForSessionType: IChatSessionsService['getCapabilitiesForSessionType'] = () =>
    undefined

  getOptionGroupsForSessionType: IChatSessionsService['getOptionGroupsForSessionType'] = () =>
    undefined

  @Unsupported
  setOptionGroupsForSessionType: IChatSessionsService['setOptionGroupsForSessionType'] = unsupported

  getChatSessionContribution: IChatSessionsService['getChatSessionContribution'] = () => undefined
  activateChatSessionItemProvider: IChatSessionsService['activateChatSessionItemProvider'] =
    async () => undefined
  onDidChangeSessionOptions: IChatSessionsService['onDidChangeSessionOptions'] = Event.None

  onDidChangeOptionGroups: IChatSessionsService['onDidChangeOptionGroups'] = Event.None

  getChatSessionItems: IChatSessionsService['getChatSessionItems'] = async function* () {}
  getCustomAgentTargetForSessionType: IChatSessionsService['getCustomAgentTargetForSessionType'] =
    () => Target.Undefined

  registerChatSessionItemController: IChatSessionsService['registerChatSessionItemController'] =
    () => Disposable.None
  refreshChatSessionItems: IChatSessionsService['refreshChatSessionItems'] = async () => {}
  resolveChatSessionItem: IChatSessionsService['resolveChatSessionItem'] = async () => undefined
  canSetChatSessionItemArchived: IChatSessionsService['canSetChatSessionItemArchived'] = () => false
  setChatSessionItemArchived: IChatSessionsService['setChatSessionItemArchived'] = () => {}
  canSetChatSessionItemRead: IChatSessionsService['canSetChatSessionItemRead'] = () => false
  setChatSessionItemRead: IChatSessionsService['setChatSessionItemRead'] = () => {}
  provideChatInputCompletions: IChatSessionsService['provideChatInputCompletions'] = async () =>
    undefined
  getChatInputCompletionTriggerCharacters: IChatSessionsService['getChatInputCompletionTriggerCharacters'] =
    async () => undefined
  requiresCustomModelsForSessionType: IChatSessionsService['requiresCustomModelsForSessionType'] =
    () => false
  supportsAutoModelForSessionType: IChatSessionsService['supportsAutoModelForSessionType'] = () =>
    true
  requiresCopilotSignInForSessionType: IChatSessionsService['requiresCopilotSignInForSessionType'] =
    () => false

  createNewChatSessionItem: IChatSessionsService['createNewChatSessionItem'] = async () => undefined
  registerSessionResourceAlias: IChatSessionsService['registerSessionResourceAlias'] = () => {}
  setMaterializedSessionResource: IChatSessionsService['setMaterializedSessionResource'] = () => {}
  getMaterializedSessionResource: IChatSessionsService['getMaterializedSessionResource'] = () =>
    undefined
  clearMaterializedSessionResource: IChatSessionsService['clearMaterializedSessionResource'] =
    () => {}
  updateChatSessionMetadata: IChatSessionsService['updateChatSessionMetadata'] = () => false

  registerChatSessionContribution: IChatSessionsService['registerChatSessionContribution'] = () =>
    Disposable.None
  getRegisteredChatSessionItemProviders: IChatSessionsService['getRegisteredChatSessionItemProviders'] =
    () => []

  @Unsupported
  updateSessionOptions: IChatSessionsService['updateSessionOptions'] = unsupported
  supportsDelegationForSessionType: IChatSessionsService['supportsDelegationForSessionType'] = () =>
    false
  sessionSupportsFork: IChatSessionsService['sessionSupportsFork'] = () => false
  sessionSupportsSideChat: IChatSessionsService['sessionSupportsSideChat'] = () => false
  observeSideChatOrigin: IChatSessionsService['observeSideChatOrigin'] = () =>
    constObservable(undefined)
  @Unsupported
  createSideChat: IChatSessionsService['createSideChat'] = unsupported
  sessionSupportsRename: IChatSessionsService['sessionSupportsRename'] = () => false

  @Unsupported
  forkChatSession: IChatSessionsService['forkChatSession'] = unsupported
  @Unsupported
  renameChatSession: IChatSessionsService['renameChatSession'] = unsupported
  @Unsupported
  deleteChatSessionItem: IChatSessionsService['deleteChatSessionItem'] = unsupported

  getSessionOptions: IChatSessionsService['getSessionOptions'] = () => undefined

  onDidCommitSession: IChatSessionsService['onDidCommitSession'] = Event.None
  @Unsupported
  fireSessionCommitted: IChatSessionsService['fireSessionCommitted'] = unsupported
  onDidChangeCustomizations: IChatSessionsService['onDidChangeCustomizations'] = Event.None
  registerCustomizationsProvider: IChatSessionsService['registerCustomizationsProvider'] = () =>
    Disposable.None
  hasCustomizationsProvider: IChatSessionsService['hasCustomizationsProvider'] = () => false
  getCustomizations: IChatSessionsService['getCustomizations'] = async () => undefined

  getNewChatSessionInputState: IChatSessionsService['getNewChatSessionInputState'] = async () =>
    undefined
}
registerSingleton(IChatSessionsService, ChatSessionsService, InstantiationType.Delayed)

class ImageResizeService implements IImageResizeService {
  _serviceBrand: undefined

  @Unsupported
  resizeImage: IImageResizeService['resizeImage'] = unsupported
}
registerSingleton(IImageResizeService, ImageResizeService, InstantiationType.Delayed)

registerSingleton(IDataChannelService, NullDataChannelService, InstantiationType.Delayed)

class AllowedMcpServersService implements IAllowedMcpServersService {
  _serviceBrand: undefined
  onDidChangeAllowedMcpServers: IAllowedMcpServersService['onDidChangeAllowedMcpServers'] =
    Event.None
  hasManagedAllowlist: IAllowedMcpServersService['hasManagedAllowlist'] = false
  getServerPolicyVariableValues: IAllowedMcpServersService['getServerPolicyVariableValues'] =
    () => []

  @Unsupported
  isAllowed: IAllowedMcpServersService['isAllowed'] = unsupported
  @Unsupported
  isServerAllowed: IAllowedMcpServersService['isServerAllowed'] = unsupported
  @Unsupported
  isServerAllowedBeforeResolution: IAllowedMcpServersService['isServerAllowedBeforeResolution'] =
    unsupported
}
registerSingleton(IAllowedMcpServersService, AllowedMcpServersService, InstantiationType.Delayed)

class ChatLayoutService implements IChatLayoutService {
  _serviceBrand: undefined

  @Unsupported
  get fontFamily(): IChatLayoutService['fontFamily'] {
    return unsupported()
  }

  @Unsupported
  get fontSize(): IChatLayoutService['fontSize'] {
    return unsupported()
  }
}
registerSingleton(IChatLayoutService, ChatLayoutService, InstantiationType.Delayed)

class NullPlanReviewFeedbackService implements IPlanReviewFeedbackService {
  _serviceBrand: undefined
  onDidChangeFeedback: IPlanReviewFeedbackService['onDidChangeFeedback'] = Event.None
  onDidChangeNavigation: IPlanReviewFeedbackService['onDidChangeNavigation'] = Event.None
  onDidChangeRegistrations: IPlanReviewFeedbackService['onDidChangeRegistrations'] = Event.None
  onDidChangePlanReviewScope: IPlanReviewFeedbackService['onDidChangePlanReviewScope'] = Event.None
  registerPlanReview: IPlanReviewFeedbackService['registerPlanReview'] = () => Disposable.None
  isActivePlanReview: IPlanReviewFeedbackService['isActivePlanReview'] = () => false
  getPlanReview: IPlanReviewFeedbackService['getPlanReview'] = () => undefined
  notifyFeedbackChanged: IPlanReviewFeedbackService['notifyFeedbackChanged'] = () => {}
  addFeedback: IPlanReviewFeedbackService['addFeedback'] = () => ''
  removeFeedback: IPlanReviewFeedbackService['removeFeedback'] = () => {}
  updateFeedback: IPlanReviewFeedbackService['updateFeedback'] = () => {}
  getFeedback: IPlanReviewFeedbackService['getFeedback'] = () => []
  clearFeedback: IPlanReviewFeedbackService['clearFeedback'] = () => {}
  getNextFeedback: IPlanReviewFeedbackService['getNextFeedback'] = () => undefined
  getNavigationBearing: IPlanReviewFeedbackService['getNavigationBearing'] = () => ({
    activeIdx: 0,
    totalCount: 0
  })
  setNavigationAnchor: IPlanReviewFeedbackService['setNavigationAnchor'] = () => {}
  submitAllFeedback: IPlanReviewFeedbackService['submitAllFeedback'] = async () => false
  submitPlanAction: IPlanReviewFeedbackService['submitPlanAction'] = async () => {}
  rejectPlan: IPlanReviewFeedbackService['rejectPlan'] = async () => {}
}

registerSingleton(
  IPlanReviewFeedbackService,
  NullPlanReviewFeedbackService,
  InstantiationType.Delayed
)

class NullChatInputNotificationService implements IChatInputNotificationService {
  _serviceBrand: undefined
  onDidChange: IChatInputNotificationService['onDidChange'] = Event.None
  onDidDismiss: IChatInputNotificationService['onDidDismiss'] = Event.None
  setNotification: IChatInputNotificationService['setNotification'] = () => {}
  deleteNotification: IChatInputNotificationService['deleteNotification'] = () => {}
  refresh: IChatInputNotificationService['refresh'] = () => {}
  dismissNotification: IChatInputNotificationService['dismissNotification'] = () => {}
  getActiveNotification: IChatInputNotificationService['getActiveNotification'] = () => undefined
  handleMessageSent: IChatInputNotificationService['handleMessageSent'] = () => {}
  announceRendered: IChatInputNotificationService['announceRendered'] = () => {}
}

registerSingleton(
  IChatInputNotificationService,
  NullChatInputNotificationService,
  InstantiationType.Delayed
)

class NullChatPhoneInputPresenter implements IChatPhoneInputPresenter {
  registerSessionModelPicker: IChatPhoneInputPresenter['registerSessionModelPicker'] = () =>
    Disposable.None
  getSessionModelPicker: IChatPhoneInputPresenter['getSessionModelPicker'] = () => undefined
  _serviceBrand: undefined
  enabled: IChatPhoneInputPresenter['enabled'] = constObservable(false)
  showCombinedModeAndModelSheet: IChatPhoneInputPresenter['showCombinedModeAndModelSheet'] =
    async () => {}
  setImpl: IChatPhoneInputPresenter['setImpl'] = () => Disposable.None
}

registerSingleton(IChatPhoneInputPresenter, NullChatPhoneInputPresenter, InstantiationType.Delayed)

class AiEditTelemetryService implements IAiEditTelemetryService {
  _serviceBrand: undefined
  @Unsupported
  createSuggestionId: IAiEditTelemetryService['createSuggestionId'] = unsupported
  handleCodeAccepted: IAiEditTelemetryService['handleCodeAccepted'] = () => {}
  handleCodeRejected: IAiEditTelemetryService['handleCodeRejected'] = () => {}
}
registerSingleton(IAiEditTelemetryService, AiEditTelemetryService, InstantiationType.Delayed)

class NullChatToolRiskAssessmentService implements IChatToolRiskAssessmentService {
  _serviceBrand: undefined
  isEnabled: IChatToolRiskAssessmentService['isEnabled'] = () => false
  getCached: IChatToolRiskAssessmentService['getCached'] = () => undefined
  assess: IChatToolRiskAssessmentService['assess'] = async () => undefined
}

registerSingleton(
  IChatToolRiskAssessmentService,
  NullChatToolRiskAssessmentService,
  InstantiationType.Delayed
)

class InlineCompletionsUnificationService implements IInlineCompletionsUnificationService {
  @Unsupported
  get state(): IInlineCompletionsUnificationService['state'] {
    return unsupported()
  }
  onDidStateChange: IInlineCompletionsUnificationService['onDidStateChange'] = Event.None
  _serviceBrand: undefined
}
registerSingleton(
  IInlineCompletionsUnificationService,
  InlineCompletionsUnificationService,
  InstantiationType.Delayed
)

class McpGalleryManifestService implements IMcpGalleryManifestService {
  mcpGalleryManifestStatus = McpGalleryManifestStatus.Unavailable
  onDidChangeMcpGalleryManifestStatus: IMcpGalleryManifestService['onDidChangeMcpGalleryManifestStatus'] =
    Event.None
  onDidChangeMcpGalleryManifest: IMcpGalleryManifestService['onDidChangeMcpGalleryManifest'] =
    Event.None
  getMcpGalleryManifest: IMcpGalleryManifestService['getMcpGalleryManifest'] = async () => null
  getDefaultMcpGalleryManifest: IMcpGalleryManifestService['getDefaultMcpGalleryManifest'] =
    async () => null
  _serviceBrand: undefined
}
registerSingleton(IMcpGalleryManifestService, McpGalleryManifestService, InstantiationType.Delayed)

class ChatModeService implements IChatModeService {
  _serviceBrand: undefined

  @Unsupported
  getLocalModes: IChatModeService['getLocalModes'] = unsupported

  @Unsupported
  createModes: IChatModeService['createModes'] = unsupported
}
registerSingleton(IChatModeService, ChatModeService, InstantiationType.Delayed)

class MarkdownRendererService implements IMarkdownRendererService {
  _serviceBrand: undefined

  @Unsupported
  render: IMarkdownRendererService['render'] = unsupported

  @Unsupported
  setDefaultCodeBlockRenderer: IMarkdownRendererService['setDefaultCodeBlockRenderer'] = unsupported
}
registerSingleton(IMarkdownRendererService, MarkdownRendererService, InstantiationType.Delayed)

class LanguageModelToolsConfirmationService implements ILanguageModelToolsConfirmationService {
  _serviceBrand: undefined

  @Unsupported
  manageConfirmationPreferences: ILanguageModelToolsConfirmationService['manageConfirmationPreferences'] =
    unsupported

  registerConfirmationContribution: ILanguageModelToolsConfirmationService['registerConfirmationContribution'] =
    () => Disposable.None

  @Unsupported
  resetToolAutoConfirmation: ILanguageModelToolsConfirmationService['resetToolAutoConfirmation'] =
    unsupported

  getPreConfirmAction: ILanguageModelToolsConfirmationService['getPreConfirmAction'] = () =>
    undefined
  getPostConfirmAction: ILanguageModelToolsConfirmationService['getPostConfirmAction'] = () =>
    undefined

  getPreConfirmActions: ILanguageModelToolsConfirmationService['getPreConfirmActions'] = () => []
  getPostConfirmActions: ILanguageModelToolsConfirmationService['getPostConfirmActions'] = () => []

  toolCanManageConfirmation: ILanguageModelToolsConfirmationService['toolCanManageConfirmation'] =
    () => false
}
registerSingleton(
  ILanguageModelToolsConfirmationService,
  LanguageModelToolsConfirmationService,
  InstantiationType.Delayed
)

// For some reasons, IChatContextService interface is derived from it's implementation
// So extract the public members so we don't have to implement all private fields of the class
type PublicMembers<T> = {
  [K in keyof T]: T[K]
}
class ChatContextService implements PublicMembers<IChatContextService> {
  _serviceBrand: undefined

  setChatContextProvider: IChatContextService['setChatContextProvider'] = () => {}
  registerChatWorkspaceContextProvider: IChatContextService['registerChatWorkspaceContextProvider'] =
    () => Disposable.None

  registerChatExplicitContextProvider: IChatContextService['registerChatExplicitContextProvider'] =
    () => Disposable.None

  registerChatResourceContextProvider: IChatContextService['registerChatResourceContextProvider'] =
    () => Disposable.None

  unregisterChatContextProvider: IChatContextService['unregisterChatContextProvider'] = () => {}

  contextForResource: IChatContextService['contextForResource'] = async () => undefined

  updateWorkspaceContextItems: IChatContextService['updateWorkspaceContextItems'] = () => {}
  getWorkspaceContextItems: IChatContextService['getWorkspaceContextItems'] = () => []
  resolveChatContext: IChatContextService['resolveChatContext'] = async (context) => context

  dispose: IChatContextService['dispose'] = () => {}

  setExecuteCommandCallback: IChatContextService['setExecuteCommandCallback'] = () => {}

  @Unsupported
  executeChatContextItemCommand: IChatContextService['executeChatContextItemCommand'] = unsupported
}

registerSingleton(IChatContextService, ChatContextService, InstantiationType.Delayed)

class RandomService implements IRandomService {
  _serviceBrand: undefined

  @Unsupported
  generateUuid: IRandomService['generateUuid'] = unsupported

  @Unsupported
  generatePrefixedUuid: IRandomService['generatePrefixedUuid'] = unsupported
}

registerSingleton(IRandomService, RandomService, InstantiationType.Delayed)

class TerminalChatService implements ITerminalChatService {
  _serviceBrand: undefined

  onDidRegisterTerminalInstanceWithToolSession: ITerminalChatService['onDidRegisterTerminalInstanceWithToolSession'] =
    Event.None

  registerTerminalInstanceWithToolSession: ITerminalChatService['registerTerminalInstanceWithToolSession'] =
    () => {}
  registerTerminalInstanceWithExecutionId: ITerminalChatService['registerTerminalInstanceWithExecutionId'] =
    () => Disposable.None
  getTerminalInstanceByToolSessionId: ITerminalChatService['getTerminalInstanceByToolSessionId'] =
    async () => undefined
  getTerminalInstanceByExecutionId: ITerminalChatService['getTerminalInstanceByExecutionId'] = () =>
    undefined

  getToolSessionTerminalInstances: ITerminalChatService['getToolSessionTerminalInstances'] =
    () => []

  getToolSessionIdForInstance: ITerminalChatService['getToolSessionIdForInstance'] = () => undefined
  registerOutputSource: ITerminalChatService['registerOutputSource'] = () => Disposable.None
  getOutputSource: ITerminalChatService['getOutputSource'] = () => undefined

  registerTerminalInstanceWithChatSession: ITerminalChatService['registerTerminalInstanceWithChatSession'] =
    () => {}

  isBackgroundTerminal: ITerminalChatService['isBackgroundTerminal'] = () => false

  registerProgressPart: ITerminalChatService['registerProgressPart'] = () => Disposable.None
  setFocusedProgressPart: ITerminalChatService['setFocusedProgressPart'] = () => {}
  clearFocusedProgressPart: ITerminalChatService['clearFocusedProgressPart'] = () => {}
  getFocusedProgressPart: ITerminalChatService['getFocusedProgressPart'] = () => undefined
  getMostRecentProgressPart: ITerminalChatService['getMostRecentProgressPart'] = () => undefined
  setChatSessionAutoApproval: ITerminalChatService['setChatSessionAutoApproval'] = () => {}
  hasChatSessionAutoApproval: ITerminalChatService['hasChatSessionAutoApproval'] = () => false
  addSessionAutoApproveRule: ITerminalChatService['addSessionAutoApproveRule'] = () => {}
  getSessionAutoApproveRules: ITerminalChatService['getSessionAutoApproveRules'] = () => ({})

  getChatSessionResourceForInstance: ITerminalChatService['getChatSessionResourceForInstance'] =
    () => undefined
  continueInBackground: ITerminalChatService['continueInBackground'] = () => {}
  onDidContinueInBackground: ITerminalChatService['onDidContinueInBackground'] = Event.None

  registerAhpCommandSource: ITerminalChatService['registerAhpCommandSource'] = () => Disposable.None
  getAhpCommandSource: ITerminalChatService['getAhpCommandSource'] = () => undefined
}

registerSingleton(ITerminalChatService, TerminalChatService, InstantiationType.Delayed)

class AgentSessionsModel implements IAgentSessionsModel {
  onDidChangeSessionArchivedState: IAgentSessionsModel['onDidChangeSessionArchivedState'] =
    Event.None
  resolved: IAgentSessionsModel['resolved'] = false
  onWillResolve: IAgentSessionsModel['onWillResolve'] = Event.None
  onDidResolve: IAgentSessionsModel['onDidResolve'] = Event.None
  onDidChangeSessions: IAgentSessionsModel['onDidChangeSessions'] = Event.None
  sessions: IAgentSessionsModel['sessions'] = []
  getSession: IAgentSessionsModel['getSession'] = () => undefined
  observeSession: IAgentSessionsModel['observeSession'] = () => constObservable(undefined)
  @Unsupported
  resolve: IAgentSessionsModel['resolve'] = unsupported
}
class AgentSessionsService implements IAgentSessionsService {
  _serviceBrand: undefined

  model: IAgentSessionsService['model'] = new AgentSessionsModel()
  getSession: IAgentSessionsService['getSession'] = () => undefined
  onDidChangeSessionArchivedState: IAgentSessionsService['onDidChangeSessionArchivedState'] =
    Event.None
}

registerSingleton(IAgentSessionsService, AgentSessionsService, InstantiationType.Delayed)

class UserAttentionService implements IUserAttentionService {
  _serviceBrand: undefined
  isVsCodeFocused: IUserAttentionService['isVsCodeFocused'] = constObservable(false)
  isUserActive: IUserAttentionService['isUserActive'] = constObservable(false)
  hasUserAttention: IUserAttentionService['isUserActive'] = constObservable(false)
  totalFocusTimeMs: IUserAttentionService['totalFocusTimeMs'] = 0
  fireAfterGivenFocusTimePassed: IUserAttentionService['fireAfterGivenFocusTimePassed'] = () =>
    Disposable.None
}

registerSingleton(IUserAttentionService, UserAttentionService, InstantiationType.Delayed)

class CodeCompareModelService implements ICodeCompareModelService {
  _serviceBrand: undefined

  @Unsupported
  createModel: ICodeCompareModelService['createModel'] = unsupported
}

registerSingleton(ICodeCompareModelService, CodeCompareModelService, InstantiationType.Delayed)

class AgentSessionProjectionService implements IAgentSessionProjectionService {
  _serviceBrand: undefined

  isActive: IAgentSessionProjectionService['isActive'] = false
  activeSession: IAgentSessionProjectionService['activeSession'] = undefined
  onDidChangeProjectionMode: IAgentSessionProjectionService['onDidChangeProjectionMode'] =
    Event.None
  onDidChangeActiveSession: IAgentSessionProjectionService['onDidChangeActiveSession'] = Event.None

  @Unsupported
  enterProjection: IAgentSessionProjectionService['enterProjection'] = unsupported

  @Unsupported
  exitProjection: IAgentSessionProjectionService['exitProjection'] = unsupported
}

registerSingleton(
  IAgentSessionProjectionService,
  AgentSessionProjectionService,
  InstantiationType.Delayed
)

class AgentTitleBarStatusService implements IAgentTitleBarStatusService {
  _serviceBrand: undefined
  mode: IAgentTitleBarStatusService['mode'] = AgentStatusMode.Default
  sessionInfo: IAgentTitleBarStatusService['sessionInfo'] = undefined
  onDidChangeMode: IAgentTitleBarStatusService['onDidChangeMode'] = Event.None
  onDidChangeSessionInfo: IAgentTitleBarStatusService['onDidChangeSessionInfo'] = Event.None
  @Unsupported
  enterSessionMode: IAgentTitleBarStatusService['enterSessionMode'] = unsupported
  @Unsupported
  enterSessionReadyMode: IAgentTitleBarStatusService['enterSessionReadyMode'] = unsupported
  @Unsupported
  exitSessionReadyMode: IAgentTitleBarStatusService['exitSessionReadyMode'] = unsupported
  @Unsupported
  exitSessionMode: IAgentTitleBarStatusService['exitSessionMode'] = unsupported
  @Unsupported
  updateSessionTitle: IAgentTitleBarStatusService['updateSessionTitle'] = unsupported
}

registerSingleton(
  IAgentTitleBarStatusService,
  AgentTitleBarStatusService,
  InstantiationType.Delayed
)

class LanguageModelsConfigurationService implements ILanguageModelsConfigurationService {
  _serviceBrand: undefined
  whenReady: ILanguageModelsConfigurationService['whenReady'] = Promise.resolve()
  @Unsupported
  get configurationFile(): ILanguageModelsConfigurationService['configurationFile'] {
    return unsupported()
  }
  onDidChangeLanguageModelGroups: ILanguageModelsConfigurationService['onDidChangeLanguageModelGroups'] =
    Event.None

  getLanguageModelsProviderGroups: ILanguageModelsConfigurationService['getLanguageModelsProviderGroups'] =
    () => []
  @Unsupported
  addLanguageModelsProviderGroup: ILanguageModelsConfigurationService['addLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  updateLanguageModelsProviderGroup: ILanguageModelsConfigurationService['updateLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  removeLanguageModelsProviderGroup: ILanguageModelsConfigurationService['removeLanguageModelsProviderGroup'] =
    unsupported
  @Unsupported
  configureLanguageModels: ILanguageModelsConfigurationService['configureLanguageModels'] =
    unsupported
}

registerSingleton(
  ILanguageModelsConfigurationService,
  LanguageModelsConfigurationService,
  InstantiationType.Delayed
)

class ChatTipService implements IChatTipService {
  _serviceBrand: undefined
  onDidDismissTip: IChatTipService['onDidDismissTip'] = Event.None
  onDidNavigateTip: IChatTipService['onDidNavigateTip'] = Event.None
  onDidHideTip: IChatTipService['onDidHideTip'] = Event.None
  onDidDisableTips: IChatTipService['onDidDisableTips'] = Event.None
  onDidChangeTip: IChatTipService['onDidChangeTip'] = Event.None
  registerTipProvider: IChatTipService['registerTipProvider'] = () => Disposable.None
  getWelcomeTip: IChatTipService['getWelcomeTip'] = () => undefined

  @Unsupported
  resetSession: IChatTipService['resetSession'] = unsupported

  @Unsupported
  dismissTip: IChatTipService['dismissTip'] = unsupported
  @Unsupported
  hideTip: IChatTipService['hideTip'] = unsupported
  @Unsupported
  disableTips: IChatTipService['disableTips'] = unsupported
  @Unsupported
  navigateToNextTip: IChatTipService['navigateToNextTip'] = unsupported
  @Unsupported
  navigateToPreviousTip: IChatTipService['navigateToPreviousTip'] = unsupported
  @Unsupported
  hasMultipleTips: IChatTipService['hasMultipleTips'] = unsupported
  @Unsupported
  clearDismissedTips: IChatTipService['clearDismissedTips'] = unsupported
  @Unsupported
  dismissTipForSession: IChatTipService['dismissTipForSession'] = unsupported
  @Unsupported
  hideTipsForSession: IChatTipService['hideTipsForSession'] = unsupported
  @Unsupported
  getNextEligibleTip: IChatTipService['getNextEligibleTip'] = unsupported
  @Unsupported
  recordSlashCommandUsage: IChatTipService['recordSlashCommandUsage'] = unsupported
}

registerSingleton(IChatTipService, ChatTipService, InstantiationType.Delayed)

class ChatEditingExplanationModelManager implements IChatEditingExplanationModelManager {
  _serviceBrand: undefined

  state: IChatEditingExplanationModelManager['state'] = constObservable(new ResourceMap())

  @Unsupported
  generateExplanations: IChatEditingExplanationModelManager['generateExplanations'] = unsupported
}

registerSingleton(
  IChatEditingExplanationModelManager,
  ChatEditingExplanationModelManager,
  InstantiationType.Delayed
)

class ChatOutputPartStateCache implements IChatOutputPartStateCache {
  _serviceBrand: undefined
  get: IChatOutputPartStateCache['get'] = () => undefined
  set: IChatOutputPartStateCache['set'] = () => {}
}

registerSingleton(IChatOutputPartStateCache, ChatOutputPartStateCache, InstantiationType.Delayed)

class TerminalSandboxService implements ITerminalSandboxService {
  _serviceBrand: undefined
  isEnabled: ITerminalSandboxService['isEnabled'] = async () => false
  isSandboxAllowNetworkEnabled: ITerminalSandboxService['isSandboxAllowNetworkEnabled'] =
    async () => false
  getSandboxConfigPath: ITerminalSandboxService['getSandboxConfigPath'] = async () => undefined
  getTempDir: ITerminalSandboxService['getTempDir'] = () => undefined

  @Unsupported
  wrapCommand: ITerminalSandboxService['wrapCommand'] = unsupported

  @Unsupported
  setNeedsForceUpdateConfigFile: ITerminalSandboxService['setNeedsForceUpdateConfigFile'] =
    unsupported

  @Unsupported
  getOS: ITerminalSandboxService['getOS'] = unsupported

  @Unsupported
  getResolvedNetworkDomains: ITerminalSandboxService['getResolvedNetworkDomains'] = unsupported

  @Unsupported
  checkForSandboxingPrereqs: ITerminalSandboxService['checkForSandboxingPrereqs'] = unsupported
  @Unsupported
  checkFileAccess: ITerminalSandboxService['checkFileAccess'] = unsupported
  getMissingSandboxDependencies: ITerminalSandboxService['getMissingSandboxDependencies'] =
    async () => []
  @Unsupported
  installMissingSandboxDependencies: ITerminalSandboxService['installMissingSandboxDependencies'] =
    unsupported
  @Unsupported
  runSandboxRemediation: ITerminalSandboxService['runSandboxRemediation'] = unsupported
}

registerSingleton(ITerminalSandboxService, TerminalSandboxService, InstantiationType.Delayed)

class MeteredConnectionService implements IMeteredConnectionService {
  _serviceBrand: undefined
  isConnectionMetered: IMeteredConnectionService['isConnectionMetered'] = false
  onDidChangeIsConnectionMetered: IMeteredConnectionService['onDidChangeIsConnectionMetered'] =
    Event.None
}

registerSingleton(IMeteredConnectionService, MeteredConnectionService, InstantiationType.Delayed)

class AICustomizationWorkspaceService implements IAICustomizationWorkspaceService {
  _serviceBrand: undefined

  activeProjectRoot: IAICustomizationWorkspaceService['activeProjectRoot'] =
    constObservable(undefined)
  activeProjectLabel: IAICustomizationWorkspaceService['activeProjectLabel'] =
    constObservable(undefined)
  getActiveProjectRoot: IAICustomizationWorkspaceService['getActiveProjectRoot'] = () => undefined
  managementSections: IAICustomizationWorkspaceService['managementSections'] = []
  isSessionsWindow: IAICustomizationWorkspaceService['isSessionsWindow'] = false
  @Unsupported
  commitFiles: IAICustomizationWorkspaceService['commitFiles'] = unsupported
  @Unsupported
  generateCustomization: IAICustomizationWorkspaceService['generateCustomization'] = unsupported

  @Unsupported
  deleteFiles: IAICustomizationWorkspaceService['deleteFiles'] = unsupported
  hasOverrideProjectRoot: IAICustomizationWorkspaceService['hasOverrideProjectRoot'] =
    constObservable(false)
  @Unsupported
  setOverrideProjectRoot: IAICustomizationWorkspaceService['setOverrideProjectRoot'] = unsupported
  @Unsupported
  clearOverrideProjectRoot: IAICustomizationWorkspaceService['clearOverrideProjectRoot'] =
    unsupported
  getFilteredPromptSlashCommands: IAICustomizationWorkspaceService['getFilteredPromptSlashCommands'] =
    async () => []

  getSkillUIIntegrations: IAICustomizationWorkspaceService['getSkillUIIntegrations'] = () =>
    new Map()

  welcomePageFeatures: IAICustomizationWorkspaceService['welcomePageFeatures'] = {
    showGettingStartedBanner: false
  }
}

registerSingleton(
  IAICustomizationWorkspaceService,
  AICustomizationWorkspaceService,
  InstantiationType.Delayed
)

const nullAICustomizationItemSource: IAICustomizationItemSource = {
  sessionResource: URI.parse('ai-customization://null/source'),
  onDidAICustomizationItemsChange: Event.None,
  fetchProviderItems: async () => [],
  fetchAICustomizationItems: async () => [],
  fetchSourceFolders: (async () => []) satisfies IAICustomizationItemSource['fetchSourceFolders'],
  fetchSectionNotices: async () => [],
  dispose: () => {}
}

class NullAICustomizationItemsModel implements IAICustomizationItemsModel {
  createSessionModel: IAICustomizationItemsModel['createSessionModel'] = () => ({
    model: this,
    dispose: () => {}
  })
  getSectionNotices: IAICustomizationItemsModel['getSectionNotices'] = () => constObservable([])
  _serviceBrand: undefined
  getItems: IAICustomizationItemsModel['getItems'] = () => constObservable([])
  getActiveItemSource: IAICustomizationItemsModel['getActiveItemSource'] = () =>
    nullAICustomizationItemSource
  getCount: IAICustomizationItemsModel['getCount'] = () => constObservable(0)
  getPluginCount: IAICustomizationItemsModel['getPluginCount'] = () => constObservable(0)
  whenSectionLoaded: IAICustomizationItemsModel['whenSectionLoaded'] = async () => {}
}

registerSingleton(
  IAICustomizationItemsModel,
  NullAICustomizationItemsModel,
  InstantiationType.Delayed
)

class AgentPluginService implements IAgentPluginService {
  _serviceBrand: undefined
  plugins: IAgentPluginService['plugins'] = constObservable([])

  @Unsupported
  get enablementModel(): IEnablementModel {
    return unsupported()
  }
}

registerSingleton(IAgentPluginService, AgentPluginService, InstantiationType.Delayed)

class PluginMarketplaceService implements IPluginMarketplaceService {
  _serviceBrand: undefined
  onDidChangeMarketplaces: IPluginMarketplaceService['onDidChangeMarketplaces'] = Event.None
  fetchMarketplacePlugins: IPluginMarketplaceService['fetchMarketplacePlugins'] = async () => []
  getMarketplaceReferences: IPluginMarketplaceService['getMarketplaceReferences'] = () => []
  queryMarketplacePlugins: IPluginMarketplaceService['queryMarketplacePlugins'] = async () => ({
    items: [],
    total: 0,
    errors: []
  })
  getMarketplacePluginMetadata: IPluginMarketplaceService['getMarketplacePluginMetadata'] = () =>
    undefined

  installedPlugins: IPluginMarketplaceService['installedPlugins'] = constObservable([])
  marketplacesWithUpdates: IPluginMarketplaceService['marketplacesWithUpdates'] = constObservable(
    new Set()
  )
  @Unsupported
  addInstalledPlugin: IPluginMarketplaceService['addInstalledPlugin'] = unsupported
  @Unsupported
  removeInstalledPlugin: IPluginMarketplaceService['removeInstalledPlugin'] = unsupported
  @Unsupported
  isMarketplaceTrusted: IPluginMarketplaceService['isMarketplaceTrusted'] = unsupported
  @Unsupported
  trustMarketplace: IPluginMarketplaceService['trustMarketplace'] = unsupported
  isStrictMarketplacePolicyActive: IPluginMarketplaceService['isStrictMarketplacePolicyActive'] =
    () => false

  isMarketplaceAutoUpdateEnabled: IPluginMarketplaceService['isMarketplaceAutoUpdateEnabled'] =
    () => false
  lastFetchedPlugins: IPluginMarketplaceService['lastFetchedPlugins'] = constObservable([])
  recommendedPlugins: IPluginMarketplaceService['recommendedPlugins'] = constObservable(new Set([]))
  clearUpdatesAvailable: IPluginMarketplaceService['clearUpdatesAvailable'] = () => {}
  readPluginsFromDirectory: IPluginMarketplaceService['readPluginsFromDirectory'] = async () => []
  readSinglePluginManifest: IPluginMarketplaceService['readSinglePluginManifest'] = async () =>
    undefined
  isPluginDirectory: IPluginMarketplaceService['isPluginDirectory'] = async () => false
}

registerSingleton(IPluginMarketplaceService, PluginMarketplaceService, InstantiationType.Delayed)

class AgentPluginRepositoryService implements IAgentPluginRepositoryService {
  _serviceBrand: undefined

  @Unsupported
  getRepositoryUri: IAgentPluginRepositoryService['getRepositoryUri'] = unsupported
  @Unsupported
  getPluginInstallUri: IAgentPluginRepositoryService['getPluginInstallUri'] = unsupported
  @Unsupported
  ensureRepository: IAgentPluginRepositoryService['ensureRepository'] = unsupported
  @Unsupported
  pullRepository: IAgentPluginRepositoryService['pullRepository'] = unsupported
  @Unsupported
  getPluginSourceInstallUri: IAgentPluginRepositoryService['getPluginSourceInstallUri'] =
    unsupported
  @Unsupported
  ensurePluginSource: IAgentPluginRepositoryService['ensurePluginSource'] = unsupported
  @Unsupported
  updatePluginSource: IAgentPluginRepositoryService['updatePluginSource'] = unsupported
  @Unsupported
  getPluginSource: IAgentPluginRepositoryService['getPluginSource'] = unsupported
  @Unsupported
  cleanupPluginSource: IAgentPluginRepositoryService['cleanupPluginSource'] = unsupported
  @Unsupported
  fetchRepository: IAgentPluginRepositoryService['fetchRepository'] = unsupported
  @Unsupported
  get agentPluginsHome(): IAgentPluginRepositoryService['agentPluginsHome'] {
    return unsupported()
  }
}

registerSingleton(
  IAgentPluginRepositoryService,
  AgentPluginRepositoryService,
  InstantiationType.Delayed
)

class PluginInstallService implements IPluginInstallService {
  _serviceBrand: undefined

  @Unsupported
  ensureMarketplaceTrusted: IPluginInstallService['ensureMarketplaceTrusted'] = unsupported
  @Unsupported
  uninstallPlugin: IPluginInstallService['uninstallPlugin'] = unsupported

  @Unsupported
  installPlugin: IPluginInstallService['installPlugin'] = unsupported
  @Unsupported
  updatePlugin: IPluginInstallService['updatePlugin'] = unsupported
  @Unsupported
  getPluginInstallUri: IPluginInstallService['getPluginInstallUri'] = unsupported

  @Unsupported
  installPluginFromSource: IPluginInstallService['installPluginFromSource'] = unsupported
  @Unsupported
  validatePluginSource: IPluginInstallService['validatePluginSource'] = unsupported
  @Unsupported
  updateAllPlugins: IPluginInstallService['updateAllPlugins'] = unsupported
}

registerSingleton(IPluginInstallService, PluginInstallService, InstantiationType.Delayed)

class ChatAttachmentWidgetRegistry implements IChatAttachmentWidgetRegistry {
  hasFactory: IChatAttachmentWidgetRegistry['hasFactory'] = () => false
  _serviceBrand: undefined
  registerFactory: IChatAttachmentWidgetRegistry['registerFactory'] = () => Disposable.None
  createWidget: IChatAttachmentWidgetRegistry['createWidget'] = () => undefined
}

registerSingleton(
  IChatAttachmentWidgetRegistry,
  ChatAttachmentWidgetRegistry,
  InstantiationType.Delayed
)

class ChatDebugService implements IChatDebugService {
  _serviceBrand: undefined

  onDidAddEvent: IChatDebugService['onDidAddEvent'] = Event.None
  onDidEndSession: IChatDebugService['onDidEndSession'] = Event.None

  log: IChatDebugService['log'] = () => {}
  addEvent: IChatDebugService['addEvent'] = () => {}
  addProviderEvent: IChatDebugService['addProviderEvent'] = () => {}
  getEvents: IChatDebugService['getEvents'] = () => []
  getSessionResources: IChatDebugService['getSessionResources'] = () => []
  activeSessionResource: IChatDebugService['activeSessionResource'] = undefined
  clear(): void {
    throw new Error('Method not implemented.')
  }
  registerProvider: IChatDebugService['registerProvider'] = () => Disposable.None
  @Unsupported
  invokeProviders: IChatDebugService['invokeProviders'] = unsupported
  @Unsupported
  endSession: IChatDebugService['endSession'] = unsupported
  @Unsupported
  resolveEvent: IChatDebugService['resolveEvent'] = unsupported
  dispose: IChatDebugService['dispose'] = () => {}

  onDidClearProviderEvents: IChatDebugService['onDidClearProviderEvents'] = Event.None
  hasInvokedProviders: IChatDebugService['hasInvokedProviders'] = () => false

  exportLog: IChatDebugService['exportLog'] = async () => undefined
  @Unsupported
  importLog: IChatDebugService['importLog'] = unsupported
  isCoreEvent = () => false

  @Unsupported
  setImportedSessionTitle: IChatDebugService['setImportedSessionTitle'] = unsupported

  @Unsupported
  getImportedSessionTitle: IChatDebugService['getImportedSessionTitle'] = unsupported

  onDidChangeAvailableSessionResources: IChatDebugService['onDidChangeAvailableSessionResources'] =
    Event.None
  addAvailableSessionResources: IChatDebugService['addAvailableSessionResources'] = () => {}
  getAvailableSessionResources: IChatDebugService['getAvailableSessionResources'] = () => []
  registerAvailableSessionsFetcher: IChatDebugService['registerAvailableSessionsFetcher'] = () =>
    Disposable.None
  getHistoricalSessionTitle: IChatDebugService['getHistoricalSessionTitle'] = () => undefined
}

registerSingleton(IChatDebugService, ChatDebugService, InstantiationType.Delayed)

class GitService implements IGitService {
  _serviceBrand: undefined
  repositories: IGitService['repositories'] = []

  setDelegate: IGitService['setDelegate'] = () => Disposable.None
  openRepository: IGitService['openRepository'] = async () => undefined
}

registerSingleton(IGitService, GitService, InstantiationType.Delayed)

class McpSandboxService implements IMcpSandboxService {
  _serviceBrand: undefined
  @Unsupported
  launchInSandboxIfEnabled: IMcpSandboxService['launchInSandboxIfEnabled'] = unsupported
  isEnabled: IMcpSandboxService['isEnabled'] = async () => false

  getSandboxConfigSuggestionMessage: IMcpSandboxService['getSandboxConfigSuggestionMessage'] = () =>
    undefined
  applySandboxConfigSuggestion: IMcpSandboxService['applySandboxConfigSuggestion'] = async () =>
    false
}

registerSingleton(IMcpSandboxService, McpSandboxService, InstantiationType.Delayed)

class WorkbenchMcpGatewayService implements IWorkbenchMcpGatewayService {
  _serviceBrand: undefined
  createGateway: IWorkbenchMcpGatewayService['createGateway'] = async () => undefined
}

registerSingleton(
  IWorkbenchMcpGatewayService,
  WorkbenchMcpGatewayService,
  InstantiationType.Delayed
)

class PowerService implements IPowerService {
  _serviceBrand: undefined
  onDidSuspend: IPowerService['onDidSuspend'] = Event.None
  onDidResume: IPowerService['onDidResume'] = Event.None
  onDidChangeOnBatteryPower: IPowerService['onDidChangeOnBatteryPower'] = Event.None
  onDidChangeThermalState: IPowerService['onDidChangeThermalState'] = Event.None
  onDidChangeSpeedLimit: IPowerService['onDidChangeSpeedLimit'] = Event.None
  onWillShutdown: IPowerService['onWillShutdown'] = Event.None
  onDidLockScreen: IPowerService['onDidLockScreen'] = Event.None
  onDidUnlockScreen: IPowerService['onDidUnlockScreen'] = Event.None

  getSystemIdleState: IPowerService['getSystemIdleState'] = async () => 'unknown'

  getSystemIdleTime: IPowerService['getSystemIdleTime'] = async () => 0
  getCurrentThermalState: IPowerService['getCurrentThermalState'] = async () => 'unknown'
  isOnBatteryPower: IPowerService['isOnBatteryPower'] = async () => false
  startPowerSaveBlocker: IPowerService['startPowerSaveBlocker'] = async () => -1
  stopPowerSaveBlocker: IPowerService['stopPowerSaveBlocker'] = async () => false
  isPowerSaveBlockerStarted: IPowerService['isPowerSaveBlockerStarted'] = async () => false
}

registerSingleton(IPowerService, PowerService, InstantiationType.Delayed)

class ChatResponseResourceFileSystemProvider implements IChatResponseResourceFileSystemProvider {
  _serviceBrand: undefined

  @Unsupported
  associate: IChatResponseResourceFileSystemProvider['associate'] = unsupported

  capabilities: IChatResponseResourceFileSystemProvider['capabilities'] =
    FileSystemProviderCapabilities.None
  onDidChangeCapabilities: IChatResponseResourceFileSystemProvider['onDidChangeCapabilities'] =
    Event.None
  onDidChangeFile: IChatResponseResourceFileSystemProvider['onDidChangeFile'] = Event.None
  watch: IChatResponseResourceFileSystemProvider['watch'] = () => Disposable.None
  @Unsupported
  stat: IChatResponseResourceFileSystemProvider['stat'] = unsupported
  @Unsupported
  mkdir: IChatResponseResourceFileSystemProvider['mkdir'] = unsupported
  @Unsupported
  readdir: IChatResponseResourceFileSystemProvider['readdir'] = unsupported
  @Unsupported
  delete: IChatResponseResourceFileSystemProvider['delete'] = unsupported
  @Unsupported
  rename: IChatResponseResourceFileSystemProvider['rename'] = unsupported
}

registerSingleton(
  IChatResponseResourceFileSystemProvider,
  ChatResponseResourceFileSystemProvider,
  InstantiationType.Delayed
)

class WebBrowserViewCDPService implements IBrowserViewCDPService {
  _serviceBrand: undefined

  createSessionGroup: IBrowserViewCDPService['createSessionGroup'] = async () => {
    throw new Error('Integrated Browser is not available in web.')
  }
  destroySessionGroup: IBrowserViewCDPService['destroySessionGroup'] = async () => {}

  sendCDPMessage: IBrowserViewCDPService['sendCDPMessage'] = async () => {}
  onCDPMessage: IBrowserViewCDPService['onCDPMessage'] = () => Event.None
  onDidDestroy: IBrowserViewCDPService['onDidDestroy'] = () => Event.None
}

registerSingleton(IBrowserViewCDPService, WebBrowserViewCDPService, InstantiationType.Delayed)

class CustomizationHarnessService implements ICustomizationHarnessService {
  _serviceBrand: undefined

  activeSessionResource: ICustomizationHarnessService['activeSessionResource'] = constObservable(
    URI.parse('chat-session://local/default')
  )
  activeHarness: ICustomizationHarnessService['activeHarness'] = constObservable(SessionType.Local)
  // Not using `createVSCodeHarnessDescriptor` on purpose: importing it loads most of the chat implementation
  availableHarnesses: ICustomizationHarnessService['availableHarnesses'] = constObservable<
    IHarnessDescriptor[]
  >([
    {
      id: SessionType.Local,
      label: 'Local',
      icon: Codicon.vm
    }
  ])
  onDidChangeSlashCommands: ICustomizationHarnessService['onDidChangeSlashCommands'] = Event.None
  onDidChangeCustomAgents: ICustomizationHarnessService['onDidChangeCustomAgents'] = Event.None

  findHarnessById: ICustomizationHarnessService['findHarnessById'] = () => undefined
  getDescriptorForSession: ICustomizationHarnessService['getDescriptorForSession'] = () => undefined
  setActiveSession: ICustomizationHarnessService['setActiveSession'] = () => {}
  @Unsupported
  getActiveDescriptor: ICustomizationHarnessService['getActiveDescriptor'] = unsupported
  registerExternalHarness: ICustomizationHarnessService['registerExternalHarness'] = () =>
    Disposable.None
  getSlashCommands: ICustomizationHarnessService['getSlashCommands'] = async () => []
  getCustomAgents: ICustomizationHarnessService['getCustomAgents'] = async () => []
  resolvePromptSlashCommand: ICustomizationHarnessService['resolvePromptSlashCommand'] = async () =>
    undefined
  getSessionResourceForHarness: ICustomizationHarnessService['getSessionResourceForHarness'] = () =>
    URI.parse('chat-session://local/default')
}

registerSingleton(
  ICustomizationHarnessService,
  CustomizationHarnessService,
  InstantiationType.Delayed
)

class ChatArtifactsService implements IChatArtifactsService {
  _serviceBrand: undefined

  @Unsupported
  getArtifacts: IChatArtifactsService['getArtifacts'] = unsupported
}

registerSingleton(IChatArtifactsService, ChatArtifactsService, InstantiationType.Delayed)

class WorkspacePluginSettingsService implements IWorkspacePluginSettingsService {
  _serviceBrand: undefined
  extraMarketplaces: IWorkspacePluginSettingsService['extraMarketplaces'] = constObservable([])
  enabledPlugins: IWorkspacePluginSettingsService['enabledPlugins'] = constObservable(new Map())
}

registerSingleton(
  IWorkspacePluginSettingsService,
  WorkspacePluginSettingsService,
  InstantiationType.Delayed
)

class ChatImageCarouselService implements IChatImageCarouselService {
  _serviceBrand: undefined

  @Unsupported
  openCarouselAtResource: IChatImageCarouselService['openCarouselAtResource'] = unsupported
}

registerSingleton(IChatImageCarouselService, ChatImageCarouselService, InstantiationType.Delayed)

class BrowserViewWorkbenchService implements IBrowserViewWorkbenchService {
  @Unsupported
  getNetworkFileSystem: IBrowserViewWorkbenchService['getNetworkFileSystem'] = unsupported
  _serviceBrand: undefined
  resolveNetwork: IBrowserViewWorkbenchService['resolveNetwork'] = () => undefined
  acquireNetwork: IBrowserViewWorkbenchService['acquireNetwork'] = async () => ({
    object: undefined,
    dispose: () => {}
  })
  @Unsupported
  getNetworkStatus: IBrowserViewWorkbenchService['getNetworkStatus'] = unsupported
  onDidChangeNetworkStatus: IBrowserViewWorkbenchService['onDidChangeNetworkStatus'] = Event.None
  registerNetworkResolver: IBrowserViewWorkbenchService['registerNetworkResolver'] = () =>
    Disposable.None
  registerNetworkProxyProvider: IBrowserViewWorkbenchService['registerNetworkProxyProvider'] = () =>
    Disposable.None
  onDidChangeBrowserViews: IBrowserViewWorkbenchService['onDidChangeBrowserViews'] = Event.None
  isSharingAvailable: IBrowserViewWorkbenchService['isSharingAvailable'] = false
  onDidChangeSharingAvailable: IBrowserViewWorkbenchService['onDidChangeSharingAvailable'] =
    Event.None
  getKnownBrowserViews: IBrowserViewWorkbenchService['getKnownBrowserViews'] = () =>
    new Map<string, BrowserEditorInput>()
  registerContextualFilter: IBrowserViewWorkbenchService['registerContextualFilter'] = () =>
    Disposable.None
  getContextualBrowserViews: IBrowserViewWorkbenchService['getContextualBrowserViews'] = () =>
    new Map<string, BrowserEditorInput>()
  getPreferredGroup: IBrowserViewWorkbenchService['getPreferredGroup'] = async () => undefined
  registerOpenHandler: IBrowserViewWorkbenchService['registerOpenHandler'] = () => Disposable.None
  @Unsupported
  createBrowserView: IBrowserViewWorkbenchService['createBrowserView'] = unsupported
  @Unsupported
  createExternalBrowserView: IBrowserViewWorkbenchService['createExternalBrowserView'] = unsupported
  @Unsupported
  getOrCreateLazy: IBrowserViewWorkbenchService['getOrCreateLazy'] = unsupported
  @Unsupported
  clearGlobalStorage: IBrowserViewWorkbenchService['clearGlobalStorage'] = unsupported
  @Unsupported
  clearWorkspaceStorage: IBrowserViewWorkbenchService['clearWorkspaceStorage'] = unsupported
}

registerSingleton(
  IBrowserViewWorkbenchService,
  BrowserViewWorkbenchService,
  InstantiationType.Delayed
)

class BrowserViewCDPService implements IBrowserViewCDPService {
  _serviceBrand: undefined

  @Unsupported
  createSessionGroup: IBrowserViewCDPService['createSessionGroup'] = unsupported
  @Unsupported
  destroySessionGroup: IBrowserViewCDPService['destroySessionGroup'] = unsupported
  @Unsupported
  sendCDPMessage: IBrowserViewCDPService['sendCDPMessage'] = unsupported
  @Unsupported
  onCDPMessage: IBrowserViewCDPService['onCDPMessage'] = unsupported
  onDidDestroy = () => Event.None
}

registerSingleton(IBrowserViewCDPService, BrowserViewCDPService, InstantiationType.Delayed)

class BrowserZoomService implements IBrowserZoomService {
  _serviceBrand: undefined
  onDidChangeZoom = Event.None
  @Unsupported
  getEffectiveZoomIndex: IBrowserZoomService['getEffectiveZoomIndex'] = unsupported
  @Unsupported
  setHostZoomIndex: IBrowserZoomService['setHostZoomIndex'] = unsupported
  @Unsupported
  notifyWindowZoomChanged: IBrowserZoomService['notifyWindowZoomChanged'] = unsupported
}

registerSingleton(IBrowserZoomService, BrowserZoomService, InstantiationType.Delayed)

class SandboxHelperService implements ISandboxHelperService {
  _serviceBrand: undefined
  checkSandboxDependencies: ISandboxHelperService['checkSandboxDependencies'] = async () =>
    undefined
}

registerSingleton(ISandboxHelperService, SandboxHelperService, InstantiationType.Delayed)

class NullAgentHostResourceService implements IAgentHostResourceService {
  _serviceBrand: undefined

  @Unsupported
  list: IAgentHostResourceService['list'] = unsupported
  @Unsupported
  read: IAgentHostResourceService['read'] = unsupported
  @Unsupported
  write: IAgentHostResourceService['write'] = unsupported
  @Unsupported
  del: IAgentHostResourceService['del'] = unsupported
  @Unsupported
  move: IAgentHostResourceService['move'] = unsupported
  @Unsupported
  copy: IAgentHostResourceService['copy'] = unsupported
  @Unsupported
  resolve: IAgentHostResourceService['resolve'] = unsupported
  @Unsupported
  mkdir: IAgentHostResourceService['mkdir'] = unsupported

  check: IAgentHostResourceService['check'] = async () => false
  request: IAgentHostResourceService['request'] = async () => {}
  pendingFor: IAgentHostResourceService['pendingFor'] = () => constObservable([])
  allPending: IAgentHostResourceService['allPending'] = constObservable([])
  findPending: IAgentHostResourceService['findPending'] = () => undefined
  grantImplicitRead: IAgentHostResourceService['grantImplicitRead'] = () => Disposable.None
  connectionClosed: IAgentHostResourceService['connectionClosed'] = () => {}
}

registerSingleton(IAgentHostService, NullAgentHostService, InstantiationType.Delayed)
registerSingleton(
  IAgentHostResourceService,
  NullAgentHostResourceService,
  InstantiationType.Delayed
)

class AgentHostFileSystemService implements IAgentHostFileSystemService {
  _serviceBrand: undefined

  registerAuthority: IAgentHostFileSystemService['registerAuthority'] = () => Disposable.None
  ensureSyncedCustomizationProvider: IAgentHostFileSystemService['ensureSyncedCustomizationProvider'] =
    () => {}
}

registerSingleton(
  IAgentHostFileSystemService,
  AgentHostFileSystemService,
  InstantiationType.Delayed
)

registerSingleton(IRemoteAgentHostService, NullRemoteAgentHostService, InstantiationType.Delayed)

registerSingleton(
  ISSHRemoteAgentHostService,
  NullSSHRemoteAgentHostService,
  InstantiationType.Delayed
)

class AgentHostSessionWorkingDirectoryResolver implements IAgentHostSessionWorkingDirectoryResolver {
  _serviceBrand: undefined

  registerResolver: IAgentHostSessionWorkingDirectoryResolver['registerResolver'] = () =>
    Disposable.None
  resolve: IAgentHostSessionWorkingDirectoryResolver['resolve'] = () => undefined
  resolveRequested: IAgentHostSessionWorkingDirectoryResolver['resolveRequested'] = () => undefined
  isNewSession: IAgentHostSessionWorkingDirectoryResolver['isNewSession'] = () => true
}

registerSingleton(
  IAgentHostSessionWorkingDirectoryResolver,
  AgentHostSessionWorkingDirectoryResolver,
  InstantiationType.Delayed
)

class AgentHostConnectionsService implements IAgentHostConnectionsService {
  registerSessionResourceAlias: IAgentHostConnectionsService['registerSessionResourceAlias'] = () =>
    Disposable.None
  _serviceBrand: undefined
  onDidChangeConnections: IAgentHostConnectionsService['onDidChangeConnections'] = Event.None
  onDidChangeSessionResolution: IAgentHostConnectionsService['onDidChangeSessionResolution'] =
    Event.None
  connections: IAgentHostConnectionsService['connections'] = []
  @Unsupported
  get ambientConnection(): IAgentHostConnectionsService['ambientConnection'] {
    return unsupported()
  }
  getConnectionByAuthority: IAgentHostConnectionsService['getConnectionByAuthority'] = () =>
    undefined
  getConnectionByAddress: IAgentHostConnectionsService['getConnectionByAddress'] = () => undefined
  registerSessionResolutionPolicy: IAgentHostConnectionsService['registerSessionResolutionPolicy'] =
    () => Disposable.None
  batchSessionResolutionChanges: IAgentHostConnectionsService['batchSessionResolutionChanges'] = (
    fn
  ) => fn()
  resolveSessionResourceIdentity: IAgentHostConnectionsService['resolveSessionResourceIdentity'] =
    () => undefined
  resolveSessionResource: IAgentHostConnectionsService['resolveSessionResource'] = () => undefined
  @Unsupported
  registerSessionResource: IAgentHostConnectionsService['registerSessionResource'] = unsupported
  findSessionResource: IAgentHostConnectionsService['findSessionResource'] = () => undefined
  getSessionResource: IAgentHostConnectionsService['getSessionResource'] = () => undefined
}

registerSingleton(
  IAgentHostConnectionsService,
  AgentHostConnectionsService,
  InstantiationType.Delayed
)

class AgentHostNewSessionFolderService implements IAgentHostNewSessionFolderService {
  isNewWorktree: IAgentHostNewSessionFolderService['isNewWorktree'] = () => false
  setNewWorktree: IAgentHostNewSessionFolderService['setNewWorktree'] = () => {}
  isIsolationChosen: IAgentHostNewSessionFolderService['isIsolationChosen'] = () => false
  setIsolationChosen: IAgentHostNewSessionFolderService['setIsolationChosen'] = () => {}
  _serviceBrand: undefined
  onDidChangeFolder: IAgentHostNewSessionFolderService['onDidChangeFolder'] = Event.None
  getFolder: IAgentHostNewSessionFolderService['getFolder'] = () => undefined
  setFolder: IAgentHostNewSessionFolderService['setFolder'] = () => {}
  clear: IAgentHostNewSessionFolderService['clear'] = () => {}
  getDefaultFolder: IAgentHostNewSessionFolderService['getDefaultFolder'] = () => undefined
  resolveNewSessionPrimary: IAgentHostNewSessionFolderService['resolveNewSessionPrimary'] = () =>
    undefined
}

registerSingleton(
  IAgentHostNewSessionFolderService,
  AgentHostNewSessionFolderService,
  InstantiationType.Delayed
)

class AgentHostToolSetEnablementService implements IAgentHostToolSetEnablementService {
  _serviceBrand: undefined
  observe: IAgentHostToolSetEnablementService['observe'] = () =>
    constObservable({ toolSets: new Map(), tools: new Map() })
  getState: IAgentHostToolSetEnablementService['getState'] = () => ({
    toolSets: new Map(),
    tools: new Map()
  })
  setToolSetEnabled: IAgentHostToolSetEnablementService['setToolSetEnabled'] = () => {}
  setToolEnabled: IAgentHostToolSetEnablementService['setToolEnabled'] = () => {}
}

registerSingleton(
  IAgentHostToolSetEnablementService,
  AgentHostToolSetEnablementService,
  InstantiationType.Delayed
)

class PluginGitService implements IPluginGitService {
  _serviceBrand: undefined

  @Unsupported
  cloneRepository: IPluginGitService['cloneRepository'] = unsupported
  @Unsupported
  pull: IPluginGitService['pull'] = unsupported
  @Unsupported
  checkout: IPluginGitService['checkout'] = unsupported
  @Unsupported
  checkoutCommit: IPluginGitService['checkoutCommit'] = unsupported
  @Unsupported
  revParse: IPluginGitService['revParse'] = unsupported
  @Unsupported
  fetch: IPluginGitService['fetch'] = unsupported
  @Unsupported
  fetchRepository: IPluginGitService['fetchRepository'] = unsupported
  @Unsupported
  revListCount: IPluginGitService['revListCount'] = unsupported
}

registerSingleton(IPluginGitService, PluginGitService, InstantiationType.Delayed)

class AgentNetworkFilterService implements IAgentNetworkFilterService {
  _serviceBrand: undefined
  isUriAllowed: IAgentNetworkFilterService['isUriAllowed'] = () => false
  isEnabled: IAgentNetworkFilterService['isEnabled'] = () => false
  @Unsupported
  formatError: IAgentNetworkFilterService['formatError'] = unsupported
  onDidChange: IAgentNetworkFilterService['onDidChange'] = Event.None
}

registerSingleton(IAgentNetworkFilterService, AgentNetworkFilterService, InstantiationType.Delayed)

class AgentHostTerminalService implements IAgentHostTerminalService {
  _serviceBrand: undefined
  profiles: IAgentHostTerminalService['profiles'] = constObservable([])
  getProfileForConnection: IAgentHostTerminalService['getProfileForConnection'] = () => undefined
  registerEntry: IAgentHostTerminalService['registerEntry'] = () => Disposable.None
  @Unsupported
  createTerminal: IAgentHostTerminalService['createTerminal'] = unsupported
  @Unsupported
  createTerminalForEntry: IAgentHostTerminalService['createTerminalForEntry'] = unsupported
  reconnectTerminals: IAgentHostTerminalService['reconnectTerminals'] = async () => ({
    recovered: 0,
    total: 0
  })
  @Unsupported
  reviveTerminal: IAgentHostTerminalService['reviveTerminal'] = unsupported
  @Unsupported
  attachOutputTerminal: IAgentHostTerminalService['attachOutputTerminal'] = unsupported
  setDefaultCwd: IAgentHostTerminalService['setDefaultCwd'] = () => {}
  getAgentHostAddress: IAgentHostTerminalService['getAgentHostAddress'] = () => undefined
  isCommandExecuting: IAgentHostTerminalService['isCommandExecuting'] = () => undefined
  markCommandPending: IAgentHostTerminalService['markCommandPending'] = () => {}
  getCwd: IAgentHostTerminalService['getCwd'] = () => undefined
}

registerSingleton(IAgentHostTerminalService, AgentHostTerminalService, InstantiationType.Delayed)

class OnboardingService implements IOnboardingService {
  _serviceBrand: undefined

  onDidDismiss: IOnboardingService['onDidDismiss'] = Event.None

  @Unsupported
  show: IOnboardingService['show'] = unsupported
}

registerSingleton(IOnboardingService, OnboardingService, InstantiationType.Delayed)

class OnboardingScenarioService implements IOnboardingScenarioService {
  onDidReachWouldShow: IOnboardingScenarioService['onDidReachWouldShow'] = Event.None
  _serviceBrand: undefined
  isPresenting: IOnboardingScenarioService['isPresenting'] = constObservable(false)
  start: IOnboardingScenarioService['start'] = () => {}
  @Unsupported
  runScenario: IOnboardingScenarioService['runScenario'] = unsupported
  getScenarios: IOnboardingScenarioService['getScenarios'] = () => []
  hasBeenShown: IOnboardingScenarioService['hasBeenShown'] = () => false
  shouldShowNudge: IOnboardingScenarioService['shouldShowNudge'] = () => false
  reset: IOnboardingScenarioService['reset'] = () => {}
  resetAll: IOnboardingScenarioService['resetAll'] = () => {}
}

registerSingleton(IOnboardingScenarioService, OnboardingScenarioService, InstantiationType.Delayed)

class AgentHostDebugLogsExportService implements IAgentHostDebugLogsExportService {
  _serviceBrand: undefined

  @Unsupported
  get hostArtifactKind(): IAgentHostDebugLogsExportService['hostArtifactKind'] {
    return unsupported()
  }
  selectDestination: IAgentHostDebugLogsExportService['selectDestination'] = async () => undefined
  @Unsupported
  save: IAgentHostDebugLogsExportService['save'] = unsupported
}

registerSingleton(
  IAgentHostDebugLogsExportService,
  AgentHostDebugLogsExportService,
  InstantiationType.Delayed
)

class AgentHostUntitledProvisionalSessionService implements IAgentHostUntitledProvisionalSessionService {
  prepareSessionConfig: IAgentHostUntitledProvisionalSessionService['prepareSessionConfig'] =
    async () => {}
  getPreparedSessionConfig: IAgentHostUntitledProvisionalSessionService['getPreparedSessionConfig'] =
    () => undefined
  _serviceBrand: undefined

  onDidChange: IAgentHostUntitledProvisionalSessionService['onDidChange'] = Event.None
  get: IAgentHostUntitledProvisionalSessionService['get'] = () => undefined
  getProvisionalWorkingDirectories: IAgentHostUntitledProvisionalSessionService['getProvisionalWorkingDirectories'] =
    () => undefined
  getInitialSessionConfig: IAgentHostUntitledProvisionalSessionService['getInitialSessionConfig'] =
    () => undefined
  getInitialSessionMetadata: IAgentHostUntitledProvisionalSessionService['getInitialSessionMetadata'] =
    () => undefined
  setSessionCreationMetadata: IAgentHostUntitledProvisionalSessionService['setSessionCreationMetadata'] =
    () => {}
  clearSessionCreationMetadata: IAgentHostUntitledProvisionalSessionService['clearSessionCreationMetadata'] =
    () => {}
  getOrCreate: IAgentHostUntitledProvisionalSessionService['getOrCreate'] = async () => undefined
  waitForPending: IAgentHostUntitledProvisionalSessionService['waitForPending'] = async () =>
    undefined
  applyConfigChange: IAgentHostUntitledProvisionalSessionService['applyConfigChange'] = async () =>
    undefined
  tryRebind: IAgentHostUntitledProvisionalSessionService['tryRebind'] = async () => undefined
  disposeSession: IAgentHostUntitledProvisionalSessionService['disposeSession'] = async () => {}
  releaseSession: IAgentHostUntitledProvisionalSessionService['releaseSession'] = () => {}
  getResolvedConfig: IAgentHostUntitledProvisionalSessionService['getResolvedConfig'] = () =>
    undefined
  refreshResolvedConfig: IAgentHostUntitledProvisionalSessionService['refreshResolvedConfig'] =
    async () => {}
}

registerSingleton(
  IAgentHostUntitledProvisionalSessionService,
  AgentHostUntitledProvisionalSessionService,
  InstantiationType.Delayed
)

class RecordingService implements IRecordingService {
  _serviceBrand: undefined
  isSupported: IRecordingService['isSupported'] = false
  state: IRecordingService['state'] = RecordingState.Stopped
  onDidChangeState: IRecordingService['onDidChangeState'] = Event.None
  onDidFailRecording: IRecordingService['onDidFailRecording'] = Event.None
  getSupportedFormats: IRecordingService['getSupportedFormats'] = () => []
  @Unsupported
  startRecording: IRecordingService['startRecording'] = unsupported
  stopRecording: IRecordingService['stopRecording'] = async () => undefined
  discardRecording: IRecordingService['discardRecording'] = () => {}
  getScreenCapturePermissionStatus: IRecordingService['getScreenCapturePermissionStatus'] =
    async () => 'granted'
  requestScreenCapturePermission: IRecordingService['requestScreenCapturePermission'] = async () =>
    true
  openScreenCapturePermissionSettings: IRecordingService['openScreenCapturePermissionSettings'] =
    async () => {}
}

registerSingleton(IRecordingService, RecordingService, InstantiationType.Delayed)

class GitHubUploadService implements IGitHubUploadService {
  _serviceBrand: undefined
  @Unsupported
  resolveRepositoryId: IGitHubUploadService['resolveRepositoryId'] = unsupported
  @Unsupported
  uploadViaMobileApi: IGitHubUploadService['uploadViaMobileApi'] = unsupported
}

registerSingleton(IGitHubUploadService, GitHubUploadService, InstantiationType.Delayed)

class ChatGoalSummaryService implements IChatGoalSummaryService {
  _serviceBrand: undefined
  summarize: IChatGoalSummaryService['summarize'] = async () => undefined
}

registerSingleton(IChatGoalSummaryService, ChatGoalSummaryService, InstantiationType.Delayed)

class ChatResponseFileChangesService implements IChatResponseFileChangesService {
  _serviceBrand: undefined
  registerProvider: IChatResponseFileChangesService['registerProvider'] = () => Disposable.None
  getChangesForRequest: IChatResponseFileChangesService['getChangesForRequest'] = () => undefined
  @Unsupported
  openChangesForRequest: IChatResponseFileChangesService['openChangesForRequest'] = unsupported
}

registerSingleton(
  IChatResponseFileChangesService,
  ChatResponseFileChangesService,
  InstantiationType.Delayed
)

class MicCaptureService implements IMicCaptureService {
  _serviceBrand: undefined
  prepare: IMicCaptureService['prepare'] = () => {}
  startCapture: IMicCaptureService['startCapture'] = async () => {}
  stopCapture: IMicCaptureService['stopCapture'] = () => {}
  isCapturing: IMicCaptureService['isCapturing'] = false
  onPttStart: IMicCaptureService['onPttStart'] = Event.None
  onPttAudioChunk: IMicCaptureService['onPttAudioChunk'] = Event.None
  onPttEnd: IMicCaptureService['onPttEnd'] = Event.None
  onPttDiagnostic: IMicCaptureService['onPttDiagnostic'] = Event.None
  analyserNode: IMicCaptureService['analyserNode'] = undefined
  mediaStream: IMicCaptureService['mediaStream'] = undefined
  pttDown: IMicCaptureService['pttDown'] = async () => {}
  pttUp: IMicCaptureService['pttUp'] = () => {}
  abortPtt: IMicCaptureService['abortPtt'] = () => {}
  isMuted: IMicCaptureService['isMuted'] = false
  suppressUntil: IMicCaptureService['suppressUntil'] = () => {}
}

registerSingleton(IMicCaptureService, MicCaptureService, InstantiationType.Delayed)

class TtsPlaybackService implements ITtsPlaybackService {
  _serviceBrand: undefined
  playAudioChunk: ITtsPlaybackService['playAudioChunk'] = () => {}
  stopPlayback: ITtsPlaybackService['stopPlayback'] = () => {}
  isPlaying: ITtsPlaybackService['isPlaying'] = false
  onPlaybackStarted: ITtsPlaybackService['onPlaybackStarted'] = Event.None
  onPlaybackStopped: ITtsPlaybackService['onPlaybackStopped'] = Event.None
  getLastPlayedSamples: ITtsPlaybackService['getLastPlayedSamples'] = () => null
  analyserNode: ITtsPlaybackService['analyserNode'] = undefined
  @Unsupported
  ensureContext: ITtsPlaybackService['ensureContext'] = unsupported
  closeContext: ITtsPlaybackService['closeContext'] = () => {}
}

registerSingleton(ITtsPlaybackService, TtsPlaybackService, InstantiationType.Delayed)

class VoiceClientService implements IVoiceClientService {
  _serviceBrand: undefined
  hasGptLiveByok: IVoiceClientService['hasGptLiveByok'] = async () => false
  connect: IVoiceClientService['connect'] = async () => {}
  disconnect: IVoiceClientService['disconnect'] = () => {}
  sendPttStart: IVoiceClientService['sendPttStart'] = () => {}
  sendPttAudioChunk: IVoiceClientService['sendPttAudioChunk'] = () => {}
  sendPttEnd: IVoiceClientService['sendPttEnd'] = () => {}
  sendPttDiagnostic: IVoiceClientService['sendPttDiagnostic'] = () => {}
  sendSessionContext: IVoiceClientService['sendSessionContext'] = () => {}
  flushSessionContext: IVoiceClientService['flushSessionContext'] = () => {}
  invalidateSessionCache: IVoiceClientService['invalidateSessionCache'] = () => {}
  sendToolResult: IVoiceClientService['sendToolResult'] = () => {}
  sendNarrationPlaybackComplete: IVoiceClientService['sendNarrationPlaybackComplete'] = () => {}
  requestNarration: IVoiceClientService['requestNarration'] = () => undefined
  sendSessionStateChange: IVoiceClientService['sendSessionStateChange'] = () => {}
  stopSpeaking: IVoiceClientService['stopSpeaking'] = () => {}
  prepareForInputTargetChange: IVoiceClientService['prepareForInputTargetChange'] = () => {}
  sendStartSession: IVoiceClientService['sendStartSession'] = () => {}
  sendResumeSession: IVoiceClientService['sendResumeSession'] = () => {}
  submitFeedback: IVoiceClientService['submitFeedback'] = async () => ({
    ok: false,
    error: 'Unsupported'
  })
  onTranscription: IVoiceClientService['onTranscription'] = Event.None
  onAudioResponse: IVoiceClientService['onAudioResponse'] = Event.None
  onBargeIn: IVoiceClientService['onBargeIn'] = Event.None
  onNarrationAck: IVoiceClientService['onNarrationAck'] = Event.None
  onNarrationUnblocked: IVoiceClientService['onNarrationUnblocked'] = Event.None
  onNarrationInterrupted: IVoiceClientService['onNarrationInterrupted'] = Event.None
  onToolCall: IVoiceClientService['onToolCall'] = Event.None
  onSpeechStarted: IVoiceClientService['onSpeechStarted'] = Event.None
  onSessionInit: IVoiceClientService['onSessionInit'] = Event.None
  onError: IVoiceClientService['onError'] = Event.None
  onDidChangeConnectionState: IVoiceClientService['onDidChangeConnectionState'] = Event.None
  onDidChangeRemoteAudioState: IVoiceClientService['onDidChangeRemoteAudioState'] = Event.None
  onFatalDisconnect: IVoiceClientService['onFatalDisconnect'] = Event.None
  onConnectionIssue: IVoiceClientService['onConnectionIssue'] = Event.None
  onTurnAutoEnded: IVoiceClientService['onTurnAutoEnded'] = Event.None
  isConnected: IVoiceClientService['isConnected'] = false
  isResuming: IVoiceClientService['isResuming'] = false
  isSessionAwarenessEnabled: IVoiceClientService['isSessionAwarenessEnabled'] = false
  willReconnect: IVoiceClientService['willReconnect'] = false
  currentSessionId: IVoiceClientService['currentSessionId'] = undefined
}

registerSingleton(IVoiceClientService, VoiceClientService, InstantiationType.Delayed)

class VoiceSessionController implements IVoiceSessionController {
  _serviceBrand: undefined
  voiceState: IVoiceSessionController['voiceState'] = constObservable('idle')
  statusText: IVoiceSessionController['statusText'] = constObservable('')
  transcriptTurns: IVoiceSessionController['transcriptTurns'] = constObservable([])
  isConnected: IVoiceSessionController['isConnected'] = constObservable(false)
  isConnecting: IVoiceSessionController['isConnecting'] = constObservable(false)
  isReconnecting: IVoiceSessionController['isReconnecting'] = constObservable(false)
  isUsingGptLive: IVoiceSessionController['isUsingGptLive'] = false
  isMuted: IVoiceSessionController['isMuted'] = constObservable(false)
  pendingToolConfirmations: IVoiceSessionController['pendingToolConfirmations'] = constObservable(
    []
  )
  targetSession: IVoiceSessionController['targetSession'] = constObservable(undefined)
  hasDraftTarget: IVoiceSessionController['hasDraftTarget'] = constObservable(false)
  getLastSpokenResponseSession: IVoiceSessionController['getLastSpokenResponseSession'] = () =>
    undefined
  connect: IVoiceSessionController['connect'] = async () => {}
  setActiveWindow: IVoiceSessionController['setActiveWindow'] = () => {}
  disconnect: IVoiceSessionController['disconnect'] = () => {}
  pttDown: IVoiceSessionController['pttDown'] = () => {}
  pttUp: IVoiceSessionController['pttUp'] = () => {}
  stopListening: IVoiceSessionController['stopListening'] = () => {}
  setMuted: IVoiceSessionController['setMuted'] = () => {}
  setAutoListenHeld: IVoiceSessionController['setAutoListenHeld'] = () => {}
  discardListening: IVoiceSessionController['discardListening'] = () => {}
  finishListeningAndSubmitTo: IVoiceSessionController['finishListeningAndSubmitTo'] = () => {}
  markUserCancelled: IVoiceSessionController['markUserCancelled'] = () => {}
  setTargetSession: IVoiceSessionController['setTargetSession'] = () => {}
  setDraftTarget: IVoiceSessionController['setDraftTarget'] = () => {}
  newSessionAsTarget: IVoiceSessionController['newSessionAsTarget'] = async () => false
  setActiveSessionShown: IVoiceSessionController['setActiveSessionShown'] = () => {}
  promoteDraftTarget: IVoiceSessionController['promoteDraftTarget'] = () => {}
  activateSession: IVoiceSessionController['activateSession'] = () => {}
  submitFeedback: IVoiceSessionController['submitFeedback'] = async () => ({
    ok: false,
    error: 'Unsupported'
  })
  simulateConnection: IVoiceSessionController['simulateConnection'] = () => {}
}

registerSingleton(IVoiceSessionController, VoiceSessionController, InstantiationType.Delayed)

class VoiceToolDispatchService implements IVoiceToolDispatchService {
  @Unsupported
  createChatSession: IVoiceToolDispatchService['createChatSession'] = unsupported
  _serviceBrand: undefined
  setDelegate: IVoiceToolDispatchService['setDelegate'] = () => {}
  dispatchToolCall: IVoiceToolDispatchService['dispatchToolCall'] = async () => ''
  @Unsupported
  respondToSession: IVoiceToolDispatchService['respondToSession'] = unsupported
}

registerSingleton(IVoiceToolDispatchService, VoiceToolDispatchService, InstantiationType.Delayed)

class VoicePlaybackService implements IVoicePlaybackService {
  _serviceBrand: undefined
  speakingSession: IVoicePlaybackService['speakingSession'] = constObservable(undefined)
  lastPlayedVersion: IVoicePlaybackService['lastPlayedVersion'] = constObservable(0)
  pendingResponseVersion: IVoicePlaybackService['pendingResponseVersion'] = constObservable(0)
  notifyPlaybackStart: IVoicePlaybackService['notifyPlaybackStart'] = () => {}
  notifyPlaybackEnd: IVoicePlaybackService['notifyPlaybackEnd'] = () => {}
  getLastPlayed: IVoicePlaybackService['getLastPlayed'] = () => undefined
  hasLastPlayed: IVoicePlaybackService['hasLastPlayed'] = () => false
  setPendingResponse: IVoicePlaybackService['setPendingResponse'] = () => {}
  hasPendingResponse: IVoicePlaybackService['hasPendingResponse'] = () => false
  replay: IVoicePlaybackService['replay'] = async () => {}
  stop: IVoicePlaybackService['stop'] = () => {}
}

registerSingleton(IVoicePlaybackService, VoicePlaybackService, InstantiationType.Delayed)

class VoiceTranscriptStore implements IVoiceTranscriptStore {
  _serviceBrand: undefined
  appendTurn: IVoiceTranscriptStore['appendTurn'] = async () => {}
  loadTurns: IVoiceTranscriptStore['loadTurns'] = async () => []
  getIndexEntry: IVoiceTranscriptStore['getIndexEntry'] = () => undefined
  archiveUpTo: IVoiceTranscriptStore['archiveUpTo'] = async () => {}
  unarchive: IVoiceTranscriptStore['unarchive'] = async () => {}
  deleteAll: IVoiceTranscriptStore['deleteAll'] = async () => {}
}

registerSingleton(IVoiceTranscriptStore, VoiceTranscriptStore, InstantiationType.Delayed)

class AgentsVoiceWindowService implements IAgentsVoiceWindowService {
  _serviceBrand: undefined
  isOpen: IAgentsVoiceWindowService['isOpen'] = false
  onDidChangeOpen: IAgentsVoiceWindowService['onDidChangeOpen'] = Event.None
  openWindow: IAgentsVoiceWindowService['openWindow'] = async () => {}
  closeWindow: IAgentsVoiceWindowService['closeWindow'] = () => {}
  toggleWindow: IAgentsVoiceWindowService['toggleWindow'] = async () => {}
}

registerSingleton(IAgentsVoiceWindowService, AgentsVoiceWindowService, InstantiationType.Delayed)

class AgentHostEnablementService implements IAgentHostEnablementService {
  _serviceBrand: undefined
  enabled: IAgentHostEnablementService['enabled'] = constObservable(false)
  managedSandboxEnforced: IAgentHostEnablementService['managedSandboxEnforced'] =
    constObservable(false)
  managedSandboxAllowsBypass: IAgentHostEnablementService['managedSandboxAllowsBypass'] =
    constObservable(false)
}

registerSingleton(IAgentHostEnablementService, AgentHostEnablementService, InstantiationType.Eager)

class AgentHostCustomizationService implements IAgentHostCustomizationService {
  getHostPermissions: IAgentHostCustomizationService['getHostPermissions'] = () => undefined
  @Unsupported
  setHostPermissions: IAgentHostCustomizationService['setHostPermissions'] = unsupported
  _serviceBrand: undefined
  onDidChangeCustomAgents: IAgentHostCustomizationService['onDidChangeCustomAgents'] = Event.None
  onDidChangeCustomizations: IAgentHostCustomizationService['onDidChangeCustomizations'] =
    Event.None
  getCustomAgents: IAgentHostCustomizationService['getCustomAgents'] = () => []
  getCustomizations: IAgentHostCustomizationService['getCustomizations'] = () => []
  getClientPluginUri: IAgentHostCustomizationService['getClientPluginUri'] = () => undefined
  whenCustomizationsReady: IAgentHostCustomizationService['whenCustomizationsReady'] = async () =>
    false
  getFolderPickerDecision: IAgentHostCustomizationService['getFolderPickerDecision'] = () =>
    undefined
  getWorkingDirectory: IAgentHostCustomizationService['getWorkingDirectory'] = () => undefined
  getWorkingDirectories: IAgentHostCustomizationService['getWorkingDirectories'] = () => []
  getClientWorkingDirectoryUris: IAgentHostCustomizationService['getClientWorkingDirectoryUris'] =
    () => []
  getMcpServers: IAgentHostCustomizationService['getMcpServers'] = () => []
  addMcpServer: IAgentHostCustomizationService['addMcpServer'] = () => {}
  authenticateMcpServer: IAgentHostCustomizationService['authenticateMcpServer'] = async () => false
  setCustomizationEnablement: IAgentHostCustomizationService['setCustomizationEnablement'] =
    () => {}
  showMcpServerLog: IAgentHostCustomizationService['showMcpServerLog'] = async () => {}
}

registerSingleton(
  IAgentHostCustomizationService,
  AgentHostCustomizationService,
  InstantiationType.Delayed
)

class AgentHostActiveClientService implements IAgentHostActiveClientService {
  _serviceBrand: undefined
  @Unsupported
  acquireScope: IAgentHostActiveClientService['acquireScope'] = unsupported
  acquireMcpServerSupportScope: IAgentHostActiveClientService['acquireMcpServerSupportScope'] =
    () => undefined
  @Unsupported
  getSyncProvider: IAgentHostActiveClientService['getSyncProvider'] = unsupported
  getOrigin: IAgentHostActiveClientService['getOrigin'] = () => undefined
  areScopeRootsEqual: IAgentHostActiveClientService['areScopeRootsEqual'] = () => false
  isBundledMcpServer: IAgentHostActiveClientService['isBundledMcpServer'] = () => false
  setSessionTools: IAgentHostActiveClientService['setSessionTools'] = () => {}
  moveSessionTools: IAgentHostActiveClientService['moveSessionTools'] = () => {}
  clearSessionTools: IAgentHostActiveClientService['clearSessionTools'] = () => {}
  acquireSessionTools: IAgentHostActiveClientService['acquireSessionTools'] = () => ({
    object: constObservable([]),
    dispose: () => {}
  })
}

registerSingleton(
  IAgentHostActiveClientService,
  AgentHostActiveClientService,
  InstantiationType.Delayed
)

class AgentHostImportConversationStore implements IAgentHostImportConversationStore {
  _serviceBrand: undefined
  private readonly conversations = new ResourceMap<
    Exclude<ReturnType<IAgentHostImportConversationStore['take']>, undefined>
  >()

  set: IAgentHostImportConversationStore['set'] = (resource, conversation) => {
    this.conversations.set(resource, conversation)
  }
  take: IAgentHostImportConversationStore['take'] = (resource) => {
    const conversation = this.conversations.get(resource)
    this.conversations.delete(resource)
    return conversation
  }
  rename: IAgentHostImportConversationStore['rename'] = (oldResource, newResource) => {
    const conversation = this.conversations.get(oldResource)
    if (conversation != null) {
      this.conversations.delete(oldResource)
      this.conversations.set(newResource, conversation)
    }
  }
}

registerSingleton(
  IAgentHostImportConversationStore,
  AgentHostImportConversationStore,
  InstantiationType.Delayed
)

class AgentHostProtectedResourcesService implements IAgentHostProtectedResourcesService {
  _serviceBrand: undefined
  onDidChange: IAgentHostProtectedResourcesService['onDidChange'] = Event.None
  getProtectedResources: IAgentHostProtectedResourcesService['getProtectedResources'] = () =>
    undefined
}

registerSingleton(
  IAgentHostProtectedResourcesService,
  AgentHostProtectedResourcesService,
  InstantiationType.Delayed
)

class AgentHostSessionWorkingDirectorySynchronizer implements IAgentHostSessionWorkingDirectorySynchronizer {
  _serviceBrand: undefined
  register: IAgentHostSessionWorkingDirectorySynchronizer['register'] = () => Disposable.None
  reconcile: IAgentHostSessionWorkingDirectorySynchronizer['reconcile'] = async () => {}
}

registerSingleton(
  IAgentHostSessionWorkingDirectorySynchronizer,
  AgentHostSessionWorkingDirectorySynchronizer,
  InstantiationType.Delayed
)

class AgentHostShellInitSynchronizer implements IAgentHostShellInitSynchronizer {
  _serviceBrand: undefined
  register: IAgentHostShellInitSynchronizer['register'] = () => Disposable.None
  reconcile: IAgentHostShellInitSynchronizer['reconcile'] = () => {}
}

registerSingleton(
  IAgentHostShellInitSynchronizer,
  AgentHostShellInitSynchronizer,
  InstantiationType.Delayed
)

class AgentSdkSetupService implements IAgentSdkSetupService {
  _serviceBrand: undefined
  setups: IAgentSdkSetupService['setups'] = []
  onDidChangeSetups: IAgentSdkSetupService['onDidChangeSetups'] = Event.None
  requestDownload: IAgentSdkSetupService['requestDownload'] = () => {}
  openSetupDocs: IAgentSdkSetupService['openSetupDocs'] = () => {}
  requestReload: IAgentSdkSetupService['requestReload'] = () => {}
  signInToGitHub: IAgentSdkSetupService['signInToGitHub'] = () => {}
  signIn: IAgentSdkSetupService['signIn'] = () => {}
  isDownloadPending: IAgentSdkSetupService['isDownloadPending'] = () => false
  reportSetupState: IAgentSdkSetupService['reportSetupState'] = () => {}
}

registerSingleton(IAgentSdkSetupService, AgentSdkSetupService, InstantiationType.Delayed)

class CodexAccountService implements ICodexAccountService {
  _serviceBrand: undefined
  agent: ICodexAccountService['agent'] = 'codex'
  @Unsupported
  get account(): ICodexAccountService['account'] {
    return unsupported()
  }
  onDidChangeAccount: ICodexAccountService['onDidChangeAccount'] = Event.None
  signIn: ICodexAccountService['signIn'] = () => {}
  signOut: ICodexAccountService['signOut'] = () => {}
}

registerSingleton(ICodexAccountService, CodexAccountService, InstantiationType.Delayed)

class ChatInputNoticeHubService implements IChatInputNoticeHubService {
  _serviceBrand: undefined
  registerHost: IChatInputNoticeHubService['registerHost'] = () => Disposable.None
  toggleNoticeFocus: IChatInputNoticeHubService['toggleNoticeFocus'] = () => false
}

registerSingleton(IChatInputNoticeHubService, ChatInputNoticeHubService, InstantiationType.Delayed)

class ChatModelFeedbackSurveyService implements IChatModelFeedbackSurveyService {
  _serviceBrand: undefined
  onDidChangeSurveyState: IChatModelFeedbackSurveyService['onDidChangeSurveyState'] = Event.None
  onDidChangeConfiguration: IChatModelFeedbackSurveyService['onDidChangeConfiguration'] = Event.None
  getSurvey: IChatModelFeedbackSurveyService['getSurvey'] = () => undefined
  toggle: IChatModelFeedbackSurveyService['toggle'] = () => {}
  notifyModelSwitchedAway: IChatModelFeedbackSurveyService['notifyModelSwitchedAway'] = () => {}
  answerChoice: IChatModelFeedbackSurveyService['answerChoice'] = () => {}
  submit: IChatModelFeedbackSurveyService['submit'] = () => {}
  dismiss: IChatModelFeedbackSurveyService['dismiss'] = () => {}
  setCommentDraft: IChatModelFeedbackSurveyService['setCommentDraft'] = () => {}
}

registerSingleton(
  IChatModelFeedbackSurveyService,
  ChatModelFeedbackSurveyService,
  InstantiationType.Delayed
)

class ChatPasteTargetService implements IChatPasteTargetService {
  _serviceBrand: undefined
  private readonly targets = new ResourceMap<
    Exclude<ReturnType<IChatPasteTargetService['getTarget']>, undefined>
  >()

  registerTarget: IChatPasteTargetService['registerTarget'] = (inputUri, target) => {
    this.targets.set(inputUri, target)
    return {
      dispose: () => {
        if (this.targets.get(inputUri) === target) {
          this.targets.delete(inputUri)
        }
      }
    }
  }
  getTarget: IChatPasteTargetService['getTarget'] = (inputUri) => this.targets.get(inputUri)
}

registerSingleton(IChatPasteTargetService, ChatPasteTargetService, InstantiationType.Delayed)

class ChatPetService implements IChatPetService {
  _serviceBrand: undefined
  enabled: IChatPetService['enabled'] = constObservable(false)
  color: IChatPetService['color'] = constObservable('stable')
  scale: IChatPetService['scale'] = constObservable(1)
  unlockedAchievements: IChatPetService['unlockedAchievements'] = constObservable([])
  unseenAchievements: IChatPetService['unseenAchievements'] = constObservable([])
  selectedAccessory: IChatPetService['selectedAccessory'] = constObservable(undefined)
  onDidUnlockAchievement: IChatPetService['onDidUnlockAchievement'] = Event.None
  horizontalPosition: IChatPetService['horizontalPosition'] = constObservable(undefined)
  getWindowColor: IChatPetService['getWindowColor'] = () => this.color
  getWindowAccessory: IChatPetService['getWindowAccessory'] = () => this.selectedAccessory
  toggle: IChatPetService['toggle'] = () => false
  setColor: IChatPetService['setColor'] = () => {}
  setScale: IChatPetService['setScale'] = () => {}
  resetScale: IChatPetService['resetScale'] = () => {}
  unlockAchievement: IChatPetService['unlockAchievement'] = () => false
  markAchievementSeen: IChatPetService['markAchievementSeen'] = () => false
  setAccessory: IChatPetService['setAccessory'] = () => {}
  resetAchievements: IChatPetService['resetAchievements'] = () => {}
  setHorizontalPosition: IChatPetService['setHorizontalPosition'] = () => {}
}

registerSingleton(IChatPetService, ChatPetService, InstantiationType.Delayed)

class ChatPetWidgetService implements IChatPetWidgetService {
  _serviceBrand: undefined
  @Unsupported
  register: IChatPetWidgetService['register'] = unsupported
  getFocusedJumpGame: IChatPetWidgetService['getFocusedJumpGame'] = () => undefined
}

registerSingleton(IChatPetWidgetService, ChatPetWidgetService, InstantiationType.Delayed)

class ChatRequestOriginService implements IChatRequestOriginService {
  _serviceBrand: undefined
  registerOpener: IChatRequestOriginService['registerOpener'] = () => Disposable.None
  open: IChatRequestOriginService['open'] = async () => false
}

registerSingleton(IChatRequestOriginService, ChatRequestOriginService, InstantiationType.Delayed)

class ChatSideChatService implements IChatSideChatService {
  _serviceBrand: undefined
  registerProvider: IChatSideChatService['registerProvider'] = () => Disposable.None
  canAskInSideChat: IChatSideChatService['canAskInSideChat'] = () => false
  askInSideChat: IChatSideChatService['askInSideChat'] = async () => {}
  observeSideChatOrigin: IChatSideChatService['observeSideChatOrigin'] = () =>
    constObservable(undefined)
  revealSideChatSource: IChatSideChatService['revealSideChatSource'] = async () => {}
}

registerSingleton(IChatSideChatService, ChatSideChatService, InstantiationType.Delayed)

class ChatSpeechToTextService implements IChatSpeechToTextService {
  _serviceBrand: undefined
  onDidChangeState: IChatSpeechToTextService['onDidChangeState'] = Event.None
  state: IChatSpeechToTextService['state'] = 'idle' as IChatSpeechToTextService['state']
  isBusy: IChatSpeechToTextService['isBusy'] = false
  currentSurface: IChatSpeechToTextService['currentSurface'] = 'chat'
  onDidUpdateTranscript: IChatSpeechToTextService['onDidUpdateTranscript'] = Event.None
  showTranscriptWhileDictating: IChatSpeechToTextService['showTranscriptWhileDictating'] = false
  analyserNode: IChatSpeechToTextService['analyserNode'] = undefined
  switchMicrophone: IChatSpeechToTextService['switchMicrophone'] = async () => undefined
  isConfigured: IChatSpeechToTextService['isConfigured'] = false
  onDidChangePreparingModel: IChatSpeechToTextService['onDidChangePreparingModel'] = Event.None
  isPreparingModel: IChatSpeechToTextService['isPreparingModel'] = false
  onDidChangeDownloadingModel: IChatSpeechToTextService['onDidChangeDownloadingModel'] = Event.None
  isDownloadingModel: IChatSpeechToTextService['isDownloadingModel'] = false
  onDidChangeModelDownloadProgress: IChatSpeechToTextService['onDidChangeModelDownloadProgress'] =
    Event.None
  modelDownloadProgress: IChatSpeechToTextService['modelDownloadProgress'] = undefined
  @Unsupported
  start: IChatSpeechToTextService['start'] = unsupported
  stopAndTranscribe: IChatSpeechToTextService['stopAndTranscribe'] = async () => undefined
  cancel: IChatSpeechToTextService['cancel'] = async () => {}
  currentBackend: IChatSpeechToTextService['currentBackend'] = 'nemo'
  logDictationAccuracy: IChatSpeechToTextService['logDictationAccuracy'] = () => {}
}

registerSingleton(IChatSpeechToTextService, ChatSpeechToTextService, InstantiationType.Eager)

class ChatSubmitRequestHandlerService implements IChatSubmitRequestHandlerService {
  _serviceBrand: undefined
  register: IChatSubmitRequestHandlerService['register'] = () => Disposable.None
  tryHandle: IChatSubmitRequestHandlerService['tryHandle'] = async () => ({
    outcome: ChatSubmitRequestOutcome.Continue
  })
}

registerSingleton(
  IChatSubmitRequestHandlerService,
  ChatSubmitRequestHandlerService,
  InstantiationType.Delayed
)

class CustomizationMigrationService implements ICustomizationMigrationService {
  _serviceBrand: undefined
  onDidChangeCustomizations: ICustomizationMigrationService['onDidChangeCustomizations'] =
    Event.None
  onDidChangePluginMarketplaces: ICustomizationMigrationService['onDidChangePluginMarketplaces'] =
    Event.None
  @Unsupported
  computeMigration: ICustomizationMigrationService['computeMigration'] = unsupported
  @Unsupported
  migrateMcpServers: ICustomizationMigrationService['migrateMcpServers'] = unsupported
  @Unsupported
  migratePluginMarketplaces: ICustomizationMigrationService['migratePluginMarketplaces'] =
    unsupported
  computeMigrations: ICustomizationMigrationService['computeMigrations'] = async () => []
  computeMigrationHint: ICustomizationMigrationService['computeMigrationHint'] = async () =>
    undefined
}

registerSingleton(
  ICustomizationMigrationService,
  CustomizationMigrationService,
  InstantiationType.Delayed
)

class DictationOnboardingService implements IDictationOnboardingService {
  _serviceBrand: undefined
  isVisible: IDictationOnboardingService['isVisible'] = false
  registerHost: IDictationOnboardingService['registerHost'] = () => Disposable.None
  showIfNeeded: IDictationOnboardingService['showIfNeeded'] = () => false
  show: IDictationOnboardingService['show'] = () => false
  refreshMicrophones: IDictationOnboardingService['refreshMicrophones'] = () => {}
  reset: IDictationOnboardingService['reset'] = () => {}
}

registerSingleton(
  IDictationOnboardingService,
  DictationOnboardingService,
  InstantiationType.Delayed
)

class DiffEditorCommandsService implements IDiffEditorCommandsService {
  _serviceBrand: undefined
  toggleRenderSideBySide: IDiffEditorCommandsService['toggleRenderSideBySide'] = async () => {}
  setViewMode: IDiffEditorCommandsService['setViewMode'] = async () => {}
  openActiveDiffSide: IDiffEditorCommandsService['openActiveDiffSide'] = async () => {}
  navigateInDiffEditor: IDiffEditorCommandsService['navigateInDiffEditor'] = () => {}
  focusInDiffEditor: IDiffEditorCommandsService['focusInDiffEditor'] = () => {}
  toggleDiffIgnoreTrimWhitespace: IDiffEditorCommandsService['toggleDiffIgnoreTrimWhitespace'] =
    async () => {}
  swapDiffSides: IDiffEditorCommandsService['swapDiffSides'] = async () => {}
}

registerSingleton(IDiffEditorCommandsService, DiffEditorCommandsService, InstantiationType.Delayed)

class InlineChatSessionResolver implements IInlineChatSessionResolver {
  _serviceBrand: undefined
  resolve: IInlineChatSessionResolver['resolve'] = async () => undefined
}

registerSingleton(IInlineChatSessionResolver, InlineChatSessionResolver, InstantiationType.Delayed)

class LinkPresentationService implements ILinkPresentationService {
  _serviceBrand: undefined
  onDidChangeLinkPresentationRules: ILinkPresentationService['onDidChangeLinkPresentationRules'] =
    Event.None
  linkPresentationRules: ILinkPresentationService['linkPresentationRules'] = []
  registerLinkPresentationProvider: ILinkPresentationService['registerLinkPresentationProvider'] =
    () => Disposable.None
  registerExtensionLinkPresentationProvider: ILinkPresentationService['registerExtensionLinkPresentationProvider'] =
    () => Disposable.None
  getLinkPresentationRule: ILinkPresentationService['getLinkPresentationRule'] = () => undefined
  createLinkPresentationWatcher: ILinkPresentationService['createLinkPresentationWatcher'] = () =>
    undefined
}

registerSingleton(ILinkPresentationService, LinkPresentationService, InstantiationType.Delayed)

class LocalTranscriptionService implements ILocalTranscriptionService {
  _serviceBrand: undefined
  isSupported: ILocalTranscriptionService['isSupported'] = false
  onDidChangeModelStatus: ILocalTranscriptionService['onDidChangeModelStatus'] = Event.None
  onDidTranscribe: ILocalTranscriptionService['onDidTranscribe'] = Event.None
  getModelStatus: ILocalTranscriptionService['getModelStatus'] = async () => ({
    state: LocalTranscriptionModelState.Error,
    error: 'unsupported'
  })
  @Unsupported
  importModel: ILocalTranscriptionService['importModel'] = unsupported
  @Unsupported
  start: ILocalTranscriptionService['start'] = unsupported
  pushAudio: ILocalTranscriptionService['pushAudio'] = async () => {}
  stop: ILocalTranscriptionService['stop'] = async () => ''
  cancel: ILocalTranscriptionService['cancel'] = async () => {}
}

registerSingleton(ILocalTranscriptionService, LocalTranscriptionService, InstantiationType.Delayed)

class RemoteTunnelService implements IRemoteTunnelService {
  _serviceBrand: undefined
  onDidChangeTunnelStatus: IRemoteTunnelService['onDidChangeTunnelStatus'] = Event.None
  @Unsupported
  getTunnelStatus: IRemoteTunnelService['getTunnelStatus'] = unsupported
  @Unsupported
  getMode: IRemoteTunnelService['getMode'] = unsupported
  onDidChangeMode: IRemoteTunnelService['onDidChangeMode'] = Event.None
  onDidTokenFailed: IRemoteTunnelService['onDidTokenFailed'] = Event.None
  @Unsupported
  initialize: IRemoteTunnelService['initialize'] = unsupported
  @Unsupported
  startTunnel: IRemoteTunnelService['startTunnel'] = unsupported
  stopTunnel: IRemoteTunnelService['stopTunnel'] = async () => {}
  getTunnelName: IRemoteTunnelService['getTunnelName'] = async () => undefined
}

registerSingleton(IRemoteTunnelService, RemoteTunnelService, InstantiationType.Delayed)

class SessionChatPillVisibilityService implements ISessionChatPillVisibilityService {
  _serviceBrand: undefined
  pullRequests: ISessionChatPillVisibilityService['pullRequests'] = {
    showAll: constObservable(false),
    isVisible: () => false,
    setShowAll: () => {}
  }
  subagents: ISessionChatPillVisibilityService['subagents'] = {
    showAll: constObservable(false),
    setShowAll: () => {}
  }
  readHiddenKinds: ISessionChatPillVisibilityService['readHiddenKinds'] = () => new Set()
  isVisible: ISessionChatPillVisibilityService['isVisible'] = () => false
  hide: ISessionChatPillVisibilityService['hide'] = () => {}
  toggle: ISessionChatPillVisibilityService['toggle'] = () => {}
}

registerSingleton(
  ISessionChatPillVisibilityService,
  SessionChatPillVisibilityService,
  InstantiationType.Delayed
)

class SessionSummaryHoverService implements ISessionSummaryHoverService {
  _serviceBrand: undefined
  registerProvider: ISessionSummaryHoverService['registerProvider'] = () => Disposable.None
  createHoverElement: ISessionSummaryHoverService['createHoverElement'] = async () => undefined
}

registerSingleton(
  ISessionSummaryHoverService,
  SessionSummaryHoverService,
  InstantiationType.Delayed
)

class TerminalChatSessionResolver implements ITerminalChatSessionResolver {
  _serviceBrand: undefined
  resolve: ITerminalChatSessionResolver['resolve'] = async () => undefined
}

registerSingleton(
  ITerminalChatSessionResolver,
  TerminalChatSessionResolver,
  InstantiationType.Delayed
)

class VoiceCodeTranscriptionClient implements IVoiceCodeTranscriptionClient {
  _serviceBrand: undefined
  onTranscription: IVoiceCodeTranscriptionClient['onTranscription'] = Event.None
  onError: IVoiceCodeTranscriptionClient['onError'] = Event.None
  onDidClose: IVoiceCodeTranscriptionClient['onDidClose'] = Event.None
  isConnected: IVoiceCodeTranscriptionClient['isConnected'] = false
  @Unsupported
  connect: IVoiceCodeTranscriptionClient['connect'] = unsupported
  startSession: IVoiceCodeTranscriptionClient['startSession'] = async () => {}
  sendPttStart: IVoiceCodeTranscriptionClient['sendPttStart'] = () => {}
  sendPttAudioChunk: IVoiceCodeTranscriptionClient['sendPttAudioChunk'] = () => {}
  sendPttEnd: IVoiceCodeTranscriptionClient['sendPttEnd'] = () => {}
  disconnect: IVoiceCodeTranscriptionClient['disconnect'] = () => {}
}

registerSingleton(
  IVoiceCodeTranscriptionClient,
  VoiceCodeTranscriptionClient,
  InstantiationType.Delayed
)

class VoiceInputModeService implements IVoiceInputModeService {
  _serviceBrand: undefined
  selectedMode: IVoiceInputModeService['selectedMode'] = constObservable('voice')
  voiceAvailable: IVoiceInputModeService['voiceAvailable'] = constObservable(false)
  dictationAvailable: IVoiceInputModeService['dictationAvailable'] = constObservable(false)
  handsFree: IVoiceInputModeService['handsFree'] = constObservable(false)
  simulatedVoiceState: IVoiceInputModeService['simulatedVoiceState'] = constObservable(undefined)
  simulatedHandsFree: IVoiceInputModeService['simulatedHandsFree'] = constObservable(undefined)
  simulatedVersion: IVoiceInputModeService['simulatedVersion'] = constObservable(undefined)
  simulatedHover: IVoiceInputModeService['simulatedHover'] = constObservable(false)
  setSelectedMode: IVoiceInputModeService['setSelectedMode'] = () => {}
  setSimulatedVoiceState: IVoiceInputModeService['setSimulatedVoiceState'] = () => {}
  startVoiceStateWalkthrough: IVoiceInputModeService['startVoiceStateWalkthrough'] = () => {}
  stepVoiceStateWalkthrough: IVoiceInputModeService['stepVoiceStateWalkthrough'] = () => {}
  clearSimulation: IVoiceInputModeService['clearSimulation'] = () => {}
}

registerSingleton(IVoiceInputModeService, VoiceInputModeService, InstantiationType.Delayed)

class VoiceModeOnboardingService implements IVoiceModeOnboardingService {
  _serviceBrand: undefined
  isVisible: IVoiceModeOnboardingService['isVisible'] = false
  registerHost: IVoiceModeOnboardingService['registerHost'] = () => Disposable.None
  showIfNeeded: IVoiceModeOnboardingService['showIfNeeded'] = () => {}
  show: IVoiceModeOnboardingService['show'] = () => false
}

registerSingleton(
  IVoiceModeOnboardingService,
  VoiceModeOnboardingService,
  InstantiationType.Delayed
)

class WorkspaceFolderLabelService implements IWorkspaceFolderLabelService {
  _serviceBrand: undefined
  getWorkspaceFolderLabel: IWorkspaceFolderLabelService['getWorkspaceFolderLabel'] = (folder) =>
    folder.name
}

registerSingleton(
  IWorkspaceFolderLabelService,
  WorkspaceFolderLabelService,
  InstantiationType.Delayed
)

class WorkbenchGitHubService implements IWorkbenchGitHubService {
  _serviceBrand: undefined
  @Unsupported
  acquireClient: IWorkbenchGitHubService['acquireClient'] = unsupported
  @Unsupported
  acquireAnonymousClient: IWorkbenchGitHubService['acquireAnonymousClient'] = unsupported
  @Unsupported
  acquireAnonymousRequestProviders: IWorkbenchGitHubService['acquireAnonymousRequestProviders'] =
    unsupported
  @Unsupported
  createRequestProviderScope: IWorkbenchGitHubService['createRequestProviderScope'] = unsupported
  @Unsupported
  acquireBootstrapClient: IWorkbenchGitHubService['acquireBootstrapClient'] = unsupported
  onDidChangeDefaultClient: IWorkbenchGitHubService['onDidChangeDefaultClient'] = Event.None
  @Unsupported
  acquireAnonymousApiClient: IWorkbenchGitHubService['acquireAnonymousApiClient'] = unsupported
  @Unsupported
  acquireAccountApiClient: IWorkbenchGitHubService['acquireAccountApiClient'] = unsupported
  @Unsupported
  acquireDefaultAccountClient: IWorkbenchGitHubService['acquireDefaultAccountClient'] = unsupported
  @Unsupported
  acquireDefaultAccountApiClient: IWorkbenchGitHubService['acquireDefaultAccountApiClient'] =
    unsupported
}

registerSingleton(IWorkbenchGitHubService, WorkbenchGitHubService, InstantiationType.Delayed)

class RemoteAgentHostLocationPreferenceService implements IRemoteAgentHostLocationPreferenceService {
  _serviceBrand: undefined
  onDidChangePreference: IRemoteAgentHostLocationPreferenceService['onDidChangePreference'] =
    Event.None
  getPreference: IRemoteAgentHostLocationPreferenceService['getPreference'] = () => undefined
  setPreference: IRemoteAgentHostLocationPreferenceService['setPreference'] = () => {}
}

registerSingleton(
  IRemoteAgentHostLocationPreferenceService,
  RemoteAgentHostLocationPreferenceService,
  InstantiationType.Delayed
)

class SessionsSetUpService implements ISessionsSetUpService {
  _serviceBrand: undefined
  initialSignInDialogShown: ISessionsSetUpService['initialSignInDialogShown'] = false
  whenWelcomeDone: ISessionsSetUpService['whenWelcomeDone'] = async () => {}
}

registerSingleton(ISessionsSetUpService, SessionsSetUpService, InstantiationType.Delayed)

class ChatDashboardService implements IChatDashboardService {
  _serviceBrand: undefined
  createDashboardElement: IChatDashboardService['createDashboardElement'] = () => undefined
}

registerSingleton(IChatDashboardService, ChatDashboardService, InstantiationType.Delayed)

class CustomViewGridPartService implements ICustomViewGridPartService {
  _serviceBrand: undefined
  setView: ICustomViewGridPartService['setView'] = () => {}
  focusActiveView: ICustomViewGridPartService['focusActiveView'] = () => {}
}

registerSingleton(ICustomViewGridPartService, CustomViewGridPartService, InstantiationType.Delayed)

class SessionsPartService implements ISessionsPartService {
  _serviceBrand: undefined
  shownChatCount: ISessionsPartService['shownChatCount'] = constObservable(0)
  updatePanes: ISessionsPartService['updatePanes'] = () => {}
  getGridLayout: ISessionsPartService['getGridLayout'] = () => undefined
  getPaneAtPosition: ISessionsPartService['getPaneAtPosition'] = () => undefined
  getNeighborPane: ISessionsPartService['getNeighborPane'] = () => undefined
  getViewOfPane: ISessionsPartService['getViewOfPane'] = () => undefined
  getSessionPlacement: ISessionsPartService['getSessionPlacement'] = () => undefined
  resizeSession: ISessionsPartService['resizeSession'] = () => {}
  resizePane: ISessionsPartService['resizePane'] = () => {}
  onDidInteractWithGrid: ISessionsPartService['onDidInteractWithGrid'] = Event.None
  setContentVisible: ISessionsPartService['setContentVisible'] = () => {}
  onDidFocusPane: ISessionsPartService['onDidFocusPane'] = Event.None
  toggleMaximizePane: ISessionsPartService['toggleMaximizePane'] = () => {}
  onDidToggleMaximizeSession: ISessionsPartService['onDidToggleMaximizeSession'] = Event.None
  focusNewSessionSlot: ISessionsPartService['focusNewSessionSlot'] = () => {}
  focusPane: ISessionsPartService['focusPane'] = () => {}
  getSessionView: ISessionsPartService['getSessionView'] = () => undefined
  getFocusedSessionView: ISessionsPartService['getFocusedSessionView'] = () => undefined
  focusViewOfHost: ISessionsPartService['focusViewOfHost'] = () => {}
  getActiveSessionView: ISessionsPartService['getActiveSessionView'] = () => undefined
  getSessionViewOfHost: ISessionsPartService['getSessionViewOfHost'] = () => undefined
  getPaneIdOfHost: ISessionsPartService['getPaneIdOfHost'] = () => undefined
  @Unsupported
  getProgressIndicator: ISessionsPartService['getProgressIndicator'] = unsupported
}

registerSingleton(ISessionsPartService, SessionsPartService, InstantiationType.Delayed)

class MobileVisualViewport implements IMobileVisualViewport {
  _serviceBrand: undefined
  keyboardHeight: IMobileVisualViewport['keyboardHeight'] = constObservable(0)
  isKeyboardVisible: IMobileVisualViewport['isKeyboardVisible'] = constObservable(false)
}

registerSingleton(IMobileVisualViewport, MobileVisualViewport, InstantiationType.Delayed)

class AgentFeedbackService implements IAgentFeedbackService {
  _serviceBrand: undefined
  onDidChangeFeedback: IAgentFeedbackService['onDidChangeFeedback'] = Event.None
  onDidChangeFeedbackVisibility: IAgentFeedbackService['onDidChangeFeedbackVisibility'] = Event.None
  onDidChangeNavigation: IAgentFeedbackService['onDidChangeNavigation'] = Event.None
  onDidRevealSessionComment: IAgentFeedbackService['onDidRevealSessionComment'] = Event.None
  onDidChangeFeedbackScope: IAgentFeedbackService['onDidChangeFeedbackScope'] = Event.None
  @Unsupported
  get activeFeedbackSessionResource(): IAgentFeedbackService['activeFeedbackSessionResource'] {
    return unsupported()
  }
  onDidAddFeedback: IAgentFeedbackService['onDidAddFeedback'] = Event.None
  onDidConvertFeedback: IAgentFeedbackService['onDidConvertFeedback'] = Event.None
  onDidAddReply: IAgentFeedbackService['onDidAddReply'] = Event.None
  onDidSubmitFeedback: IAgentFeedbackService['onDidSubmitFeedback'] = Event.None
  @Unsupported
  addFeedback: IAgentFeedbackService['addFeedback'] = unsupported
  acceptFeedback: IAgentFeedbackService['acceptFeedback'] = () => {}
  removeFeedback: IAgentFeedbackService['removeFeedback'] = () => {}
  updateFeedback: IAgentFeedbackService['updateFeedback'] = () => {}
  updateFeedbackSourcePullRequest: IAgentFeedbackService['updateFeedbackSourcePullRequest'] =
    () => {}
  setFeedbackResolved: IAgentFeedbackService['setFeedbackResolved'] = () => {}
  addReply: IAgentFeedbackService['addReply'] = () => {}
  getFeedback: IAgentFeedbackService['getFeedback'] = () => []
  isAgentHostSession: IAgentFeedbackService['isAgentHostSession'] = () => false
  getChatChanges: IAgentFeedbackService['getChatChanges'] = () => []
  showFeedbackInEditor: IAgentFeedbackService['showFeedbackInEditor'] = () => {}
  hideFeedbackInEditor: IAgentFeedbackService['hideFeedbackInEditor'] = () => {}
  getVisibleResolvedFeedbackIds: IAgentFeedbackService['getVisibleResolvedFeedbackIds'] = () =>
    new Set()
  hasLoadedFeedback: IAgentFeedbackService['hasLoadedFeedback'] = () => false
  getSessionForFile: IAgentFeedbackService['getSessionForFile'] = () => undefined
  getFeedbackSessionResource: IAgentFeedbackService['getFeedbackSessionResource'] = () => undefined
  registerFeedbackResourceScope: IAgentFeedbackService['registerFeedbackResourceScope'] = () =>
    Disposable.None
  getMostRecentSessionForResource: IAgentFeedbackService['getMostRecentSessionForResource'] = () =>
    undefined
  revealFeedback: IAgentFeedbackService['revealFeedback'] = async () => {}
  revealSessionComment: IAgentFeedbackService['revealSessionComment'] = async () => {}
  getNextFeedback: IAgentFeedbackService['getNextFeedback'] = () => undefined
  getNextNavigableItem: IAgentFeedbackService['getNextNavigableItem'] = () => undefined
  setNavigationAnchor: IAgentFeedbackService['setNavigationAnchor'] = () => {}
  @Unsupported
  getNavigationBearing: IAgentFeedbackService['getNavigationBearing'] = unsupported
  clearFeedback: IAgentFeedbackService['clearFeedback'] = () => {}
  markFeedbackSubmitted: IAgentFeedbackService['markFeedbackSubmitted'] = () => {}
  submitFeedback: IAgentFeedbackService['submitFeedback'] = async () => false
  addFeedbackAndSubmit: IAgentFeedbackService['addFeedbackAndSubmit'] = async () => {}
}

registerSingleton(IAgentFeedbackService, AgentFeedbackService, InstantiationType.Delayed)

class AquariumService implements IAquariumService {
  _serviceBrand: undefined
  actionVisible: IAquariumService['actionVisible'] = constObservable(false)
  @Unsupported
  mountToggle: IAquariumService['mountToggle'] = unsupported
  toggleActionVisibility: IAquariumService['toggleActionVisibility'] = () => false
  simulateStreak: IAquariumService['simulateStreak'] = () => {}
}

registerSingleton(IAquariumService, AquariumService, InstantiationType.Delayed)

class AutomationService implements IAutomationService {
  _serviceBrand: undefined
  unavailableProviders: IAutomationService['unavailableProviders'] = constObservable([])
  availableProviders: IAutomationService['availableProviders'] = constObservable([])
  canCreateAutomation: IAutomationService['canCreateAutomation'] = () => false
  canRunAutomation: IAutomationService['canRunAutomation'] = () => false
  canUpdateAutomation: IAutomationService['canUpdateAutomation'] = () => false
  canDeleteAutomation: IAutomationService['canDeleteAutomation'] = () => false
  @Unsupported
  get catalogueState(): IAutomationService['catalogueState'] {
    return unsupported()
  }
  automations: IAutomationService['automations'] = constObservable([])
  runs: IAutomationService['runs'] = constObservable([])
  getAutomation: IAutomationService['getAutomation'] = () => undefined
  runsFor: IAutomationService['runsFor'] = () => constObservable([])
  @Unsupported
  createAutomation: IAutomationService['createAutomation'] = unsupported
  @Unsupported
  updateAutomation: IAutomationService['updateAutomation'] = unsupported
  @Unsupported
  updateAutomationIfUnchanged: IAutomationService['updateAutomationIfUnchanged'] = unsupported
  deleteAutomation: IAutomationService['deleteAutomation'] = async () => {}
  @Unsupported
  runAutomation: IAutomationService['runAutomation'] = unsupported
  getActiveRunFor: IAutomationService['getActiveRunFor'] = () => undefined
}

registerSingleton(IAutomationService, AutomationService, InstantiationType.Delayed)

class AutomationRunner implements IAutomationRunner {
  _serviceBrand: undefined
  @Unsupported
  runOnce: IAutomationRunner['runOnce'] = unsupported
}

registerSingleton(IAutomationRunner, AutomationRunner, InstantiationType.Delayed)

class AutomationDialogService implements IAutomationDialogService {
  _serviceBrand: undefined
  showAutomationDialog: IAutomationDialogService['showAutomationDialog'] = async () => undefined
}

registerSingleton(IAutomationDialogService, AutomationDialogService, InstantiationType.Delayed)

class ChangesViewService implements IChangesViewService {
  @Unsupported
  getSessionChanges: IChangesViewService['getSessionChanges'] = unsupported
  activeSessionBaseBranchFullNameObs: IChangesViewService['activeSessionBaseBranchFullNameObs'] =
    constObservable(undefined)
  _serviceBrand: undefined
  activeSessionResourceObs: IChangesViewService['activeSessionResourceObs'] =
    constObservable(undefined)
  activeSessionTypeObs: IChangesViewService['activeSessionTypeObs'] = constObservable(undefined)
  activeSessionIsVirtualWorkspaceObs: IChangesViewService['activeSessionIsVirtualWorkspaceObs'] =
    constObservable(false)
  activeSessionChangesObs: IChangesViewService['activeSessionChangesObs'] = constObservable([])
  activeSessionChangesSummaryObs: IChangesViewService['activeSessionChangesSummaryObs'] =
    constObservable(undefined)
  activeSessionChangesetsObs: IChangesViewService['activeSessionChangesetsObs'] =
    constObservable(undefined)
  activeSessionChangesetsLoadingObs: IChangesViewService['activeSessionChangesetsLoadingObs'] =
    constObservable(false)
  activeSessionChangesetObs: IChangesViewService['activeSessionChangesetObs'] =
    constObservable(undefined)
  activeSessionChangesetLoadingObs: IChangesViewService['activeSessionChangesetLoadingObs'] =
    constObservable(false)
  activeSessionChangesetOperationsObs: IChangesViewService['activeSessionChangesetOperationsObs'] =
    constObservable([])
  activeSessionHasGitRepositoryObs: IChangesViewService['activeSessionHasGitRepositoryObs'] =
    constObservable(false)
  activeSessionReviewCommentCountByFileObs: IChangesViewService['activeSessionReviewCommentCountByFileObs'] =
    constObservable(new Map())
  activeSessionAgentFeedbackCountByFileObs: IChangesViewService['activeSessionAgentFeedbackCountByFileObs'] =
    constObservable(new Map())
  activeSessionStateObs: IChangesViewService['activeSessionStateObs'] = constObservable(undefined)
  activeSessionLoadingObs: IChangesViewService['activeSessionLoadingObs'] = constObservable(false)
  @Unsupported
  get activeSessionSectionCollapseStateObs(): IChangesViewService['activeSessionSectionCollapseStateObs'] {
    return unsupported()
  }
  setChangesetId: IChangesViewService['setChangesetId'] = () => {}
  showChangeset: IChangesViewService['showChangeset'] = () => {}
  viewModeObs = constObservable(ChangesViewMode.List)
  setViewMode: IChangesViewService['setViewMode'] = () => {}
  setSectionCollapsed: IChangesViewService['setSectionCollapsed'] = () => {}
  detailsViewStateTransferObs: IChangesViewService['detailsViewStateTransferObs'] =
    constObservable(undefined)
  getDetailsViewState: IChangesViewService['getDetailsViewState'] = () => undefined
  setDetailsViewState: IChangesViewService['setDetailsViewState'] = () => {}
  setChangesetFilesReviewState: IChangesViewService['setChangesetFilesReviewState'] = () => {}
}

registerSingleton(IChangesViewService, ChangesViewService, InstantiationType.Delayed)

class SessionChangesService implements ISessionChangesService {
  getChatResource: ISessionChangesService['getChatResource'] = () => undefined
  _serviceBrand: undefined
  activeSessionUncommittedChangesCountObs: ISessionChangesService['activeSessionUncommittedChangesCountObs'] =
    constObservable(undefined)
  @Unsupported
  getChangesEditorResource: ISessionChangesService['getChangesEditorResource'] = unsupported
  getSessionResource: ISessionChangesService['getSessionResource'] = () => undefined
  openChangesEditor: ISessionChangesService['openChangesEditor'] = async () => undefined
}

registerSingleton(ISessionChangesService, SessionChangesService, InstantiationType.Delayed)

class SessionTaskRunnerRegistry implements ISessionTaskRunnerRegistry {
  _serviceBrand: undefined
  register: ISessionTaskRunnerRegistry['register'] = () => Disposable.None
  getRunner: ISessionTaskRunnerRegistry['getRunner'] = () => undefined
}

registerSingleton(ISessionTaskRunnerRegistry, SessionTaskRunnerRegistry, InstantiationType.Delayed)

class SessionsTasksService implements ISessionsTasksService {
  _serviceBrand: undefined
  onDidRunTask: ISessionsTasksService['onDidRunTask'] = Event.None
  getSessionTasks: ISessionsTasksService['getSessionTasks'] = () => constObservable([])
  getSessionTasksOnce: ISessionsTasksService['getSessionTasksOnce'] = async () => []
  getAllTasks: ISessionsTasksService['getAllTasks'] = async () => []
  getNonSessionTasks: ISessionsTasksService['getNonSessionTasks'] = async () => []
  addTaskToSessions: ISessionsTasksService['addTaskToSessions'] = async () => {}
  createAndAddTask: ISessionsTasksService['createAndAddTask'] = async () => undefined
  updateTask: ISessionsTasksService['updateTask'] = async () => {}
  removeTask: ISessionsTasksService['removeTask'] = async () => {}
  runTask: ISessionsTasksService['runTask'] = async () => undefined
  getPinnedTaskLabel: ISessionsTasksService['getPinnedTaskLabel'] = () => constObservable(undefined)
  setPinnedTaskLabel: ISessionsTasksService['setPinnedTaskLabel'] = () => {}
  getBrowserUrl: ISessionsTasksService['getBrowserUrl'] = () => constObservable(undefined)
  setBrowserUrl: ISessionsTasksService['setBrowserUrl'] = () => {}
  getPinnedBrowser: ISessionsTasksService['getPinnedBrowser'] = () => constObservable(false)
  setPinnedBrowser: ISessionsTasksService['setPinnedBrowser'] = () => {}
}

registerSingleton(ISessionsTasksService, SessionsTasksService, InstantiationType.Delayed)

class ChatViewFactory implements IChatViewFactory {
  inputEditorOptions: IChatViewFactory['inputEditorOptions'] = undefined
  _serviceBrand: undefined
  @Unsupported
  createNewChatView: IChatViewFactory['createNewChatView'] = unsupported
  @Unsupported
  createChatView: IChatViewFactory['createChatView'] = unsupported
}

registerSingleton(IChatViewFactory, ChatViewFactory, InstantiationType.Delayed)

class SessionsChatViewStateService implements ISessionsChatViewStateService {
  _serviceBrand: undefined
  get: ISessionsChatViewStateService['get'] = () => undefined
  set: ISessionsChatViewStateService['set'] = () => {}
  getDraft: ISessionsChatViewStateService['getDraft'] = () => undefined
  setDraft: ISessionsChatViewStateService['setDraft'] = () => {}
}

registerSingleton(
  ISessionsChatViewStateService,
  SessionsChatViewStateService,
  InstantiationType.Delayed
)

class SessionsChatBackgroundService implements ISessionsChatBackgroundService {
  _serviceBrand: undefined
  onDidChangeBackground: ISessionsChatBackgroundService['onDidChangeBackground'] = Event.None
  getBackground: ISessionsChatBackgroundService['getBackground'] = () => undefined
  getConfiguredBackground: ISessionsChatBackgroundService['getConfiguredBackground'] = () =>
    undefined
  getConfiguredBackgroundImage: ISessionsChatBackgroundService['getConfiguredBackgroundImage'] =
    () => undefined
  getRecentBackgroundImages: ISessionsChatBackgroundService['getRecentBackgroundImages'] = () => []
  getReferencedBackgroundImages: ISessionsChatBackgroundService['getReferencedBackgroundImages'] =
    () => []
  @Unsupported
  getBackgroundImageLayout: ISessionsChatBackgroundService['getBackgroundImageLayout'] = unsupported
  setBackground: ISessionsChatBackgroundService['setBackground'] = async () => {}
  clearBackground: ISessionsChatBackgroundService['clearBackground'] = async () => {}
  setBackgroundImageLayout: ISessionsChatBackgroundService['setBackgroundImageLayout'] =
    async () => {}
}

registerSingleton(
  ISessionsChatBackgroundService,
  SessionsChatBackgroundService,
  InstantiationType.Delayed
)

class SessionArchiveNudgeService implements ISessionArchiveNudgeService {
  _serviceBrand: undefined
  experimentTriggerPending: ISessionArchiveNudgeService['experimentTriggerPending'] =
    constObservable(false)
  hasContinued: ISessionArchiveNudgeService['hasContinued'] = () => false
  shouldShowCompact: ISessionArchiveNudgeService['shouldShowCompact'] = () => false
  reportWouldShow: ISessionArchiveNudgeService['reportWouldShow'] = () => {}
  isDismissed: ISessionArchiveNudgeService['isDismissed'] = () => false
  markShown: ISessionArchiveNudgeService['markShown'] = () => {}
  dismiss: ISessionArchiveNudgeService['dismiss'] = () => {}
  showArchiveOnboarding: ISessionArchiveNudgeService['showArchiveOnboarding'] = async () => {}
  archive: ISessionArchiveNudgeService['archive'] = async () => {}
}

registerSingleton(
  ISessionArchiveNudgeService,
  SessionArchiveNudgeService,
  InstantiationType.Delayed
)

class NewChatVoiceTargetService implements INewChatVoiceTargetService {
  _serviceBrand: undefined
  activeComposer: INewChatVoiceTargetService['activeComposer'] = constObservable(undefined)
  currentVoiceInputResource: INewChatVoiceTargetService['currentVoiceInputResource'] =
    constObservable(undefined)
  registerComposer: INewChatVoiceTargetService['registerComposer'] = () => Disposable.None
  setActive: INewChatVoiceTargetService['setActive'] = () => {}
  beginVoiceTransition: INewChatVoiceTargetService['beginVoiceTransition'] = () => Disposable.None
  consumeVoiceTransition: INewChatVoiceTargetService['consumeVoiceTransition'] = () => false
}

registerSingleton(INewChatVoiceTargetService, NewChatVoiceTargetService, InstantiationType.Delayed)

class NewSessionComposerService implements INewSessionComposerService {
  getComposer: INewSessionComposerService['getComposer'] = () => undefined
  onDidSelectAgent: INewSessionComposerService['onDidSelectAgent'] = Event.None
  notifyUserAgentSelection: INewSessionComposerService['notifyUserAgentSelection'] = () => {}
  _serviceBrand: undefined
  activeComposer: INewSessionComposerService['activeComposer'] = constObservable(undefined)
  workspaceSelection: INewSessionComposerService['workspaceSelection'] = constObservable(undefined)
  userWorkspaceSelectionVersion: INewSessionComposerService['userWorkspaceSelectionVersion'] =
    constObservable(0)
  notifyUserWorkspaceSelection: INewSessionComposerService['notifyUserWorkspaceSelection'] =
    () => {}
  userNavigationVersion: INewSessionComposerService['userNavigationVersion'] = constObservable(0)
  inputVersion: INewSessionComposerService['inputVersion'] = constObservable(0)
  draftInputVersion: INewSessionComposerService['draftInputVersion'] = constObservable(0)
  hasDraftInput: INewSessionComposerService['hasDraftInput'] = undefined
  getDraftInputStateForSession: INewSessionComposerService['getDraftInputStateForSession'] = () =>
    undefined
  hasDraftInputForSession: INewSessionComposerService['hasDraftInputForSession'] = () => false
  notifyUserNavigation: INewSessionComposerService['notifyUserNavigation'] = () => {}
  onWillSendRequest: INewSessionComposerService['onWillSendRequest'] = Event.None
  notifyWillSendRequest: INewSessionComposerService['notifyWillSendRequest'] = () => {}
  registerComposer: INewSessionComposerService['registerComposer'] = () => Disposable.None
}

registerSingleton(INewSessionComposerService, NewSessionComposerService, InstantiationType.Delayed)

class SessionChatPillsDebugService implements ISessionChatPillsDebugService {
  _serviceBrand: undefined
  register: ISessionChatPillsDebugService['register'] = () => Disposable.None
  clear: ISessionChatPillsDebugService['clear'] = () => {}
  showDialog: ISessionChatPillsDebugService['showDialog'] = async () => {}
}

registerSingleton(
  ISessionChatPillsDebugService,
  SessionChatPillsDebugService,
  InstantiationType.Delayed
)

class AgentHostByokLmHandler implements IAgentHostByokLmHandler {
  onDidDelta: IAgentHostByokLmHandler['onDidDelta'] = Event.None
  _serviceBrand: undefined
  onDidChangeModels: IAgentHostByokLmHandler['onDidChangeModels'] = undefined
  @Unsupported
  chat: IAgentHostByokLmHandler['chat'] = unsupported
  listModels: IAgentHostByokLmHandler['listModels'] = async () => []
}

registerSingleton(IAgentHostByokLmHandler, AgentHostByokLmHandler, InstantiationType.Delayed)

class CodeReviewService implements ICodeReviewService {
  _serviceBrand: undefined
  getPRReviewCommentPullRequests: ICodeReviewService['getPRReviewCommentPullRequests'] = () => []
  getPRReviewCommentTargets: ICodeReviewService['getPRReviewCommentTargets'] = async () => []
  @Unsupported
  createPRReviewComment: ICodeReviewService['createPRReviewComment'] = unsupported
  @Unsupported
  getPRReviewState: ICodeReviewService['getPRReviewState'] = unsupported
  resolvePRReviewThread: ICodeReviewService['resolvePRReviewThread'] = async () => {}
  markPRReviewCommentConverted: ICodeReviewService['markPRReviewCommentConverted'] = () => {}
  dismissPRReviewComment: ICodeReviewService['dismissPRReviewComment'] = () => {}
}

registerSingleton(ICodeReviewService, CodeReviewService, InstantiationType.Delayed)

class DiffEditorOptionsService implements IDiffEditorOptionsService {
  _serviceBrand: undefined
  @Unsupported
  get viewMode(): IDiffEditorOptionsService['viewMode'] {
    return unsupported()
  }
  renderSideBySide: IDiffEditorOptionsService['renderSideBySide'] = constObservable(false)
  @Unsupported
  get diffEditorWordWrap(): IDiffEditorOptionsService['diffEditorWordWrap'] {
    return unsupported()
  }
  @Unsupported
  get editorWordWrap(): IDiffEditorOptionsService['editorWordWrap'] {
    return unsupported()
  }
  setViewMode: IDiffEditorOptionsService['setViewMode'] = () => {}
  toggleRenderSideBySide: IDiffEditorOptionsService['toggleRenderSideBySide'] = () => {}
  setDiffEditorWordWrap: IDiffEditorOptionsService['setDiffEditorWordWrap'] = async () => {}
  setEditorWordWrap: IDiffEditorOptionsService['setEditorWordWrap'] = async () => {}
}

registerSingleton(IDiffEditorOptionsService, DiffEditorOptionsService, InstantiationType.Delayed)

class GitHubSessionService implements IGitHubSessionService {
  @Unsupported
  getSessionPullRequest: IGitHubSessionService['getSessionPullRequest'] = unsupported
  _serviceBrand: undefined
  enterpriseHost: IGitHubSessionService['enterpriseHost'] = undefined
  activeSessionPullRequestObs: IGitHubSessionService['activeSessionPullRequestObs'] =
    constObservable(undefined)
  activeSessionPullRequestCIObs: IGitHubSessionService['activeSessionPullRequestCIObs'] =
    constObservable(undefined)
  activeSessionPullRequestReviewThreadsObs: IGitHubSessionService['activeSessionPullRequestReviewThreadsObs'] =
    constObservable(undefined)
  @Unsupported
  createPullRequestModelReference: IGitHubSessionService['createPullRequestModelReference'] =
    unsupported
  @Unsupported
  createPullRequestReviewThreadsModelReference: IGitHubSessionService['createPullRequestReviewThreadsModelReference'] =
    unsupported
  @Unsupported
  createPullRequestCIModelReference: IGitHubSessionService['createPullRequestCIModelReference'] =
    unsupported
  @Unsupported
  createIssueModelReference: IGitHubSessionService['createIssueModelReference'] = unsupported
  getChangedFiles: IGitHubSessionService['getChangedFiles'] = async () => []
  @Unsupported
  authenticateForRepositoryAccess: IGitHubSessionService['authenticateForRepositoryAccess'] =
    unsupported
  getRepositories: IGitHubSessionService['getRepositories'] = async () => []
  @Unsupported
  getCommit: IGitHubSessionService['getCommit'] = unsupported
  getPullRequestChangedFiles: IGitHubSessionService['getPullRequestChangedFiles'] = async () => []
  @Unsupported
  getPullRequestChanges: IGitHubSessionService['getPullRequestChanges'] = unsupported
  @Unsupported
  getFileContent: IGitHubSessionService['getFileContent'] = unsupported
  @Unsupported
  getPullRequests: IGitHubSessionService['getPullRequests'] = unsupported
  getPullRequestsWaitingForReview: IGitHubSessionService['getPullRequestsWaitingForReview'] =
    async () => []
  getPullRequestsAssignedToViewer: IGitHubSessionService['getPullRequestsAssignedToViewer'] =
    async () => []
  @Unsupported
  getPullRequestContext: IGitHubSessionService['getPullRequestContext'] = unsupported
  findPullRequestNumberByHeadBranch: IGitHubSessionService['findPullRequestNumberByHeadBranch'] =
    async () => undefined
  getRecentAssignedIssues: IGitHubSessionService['getRecentAssignedIssues'] = async () => []
  getRecentAuthoredPullRequests: IGitHubSessionService['getRecentAuthoredPullRequests'] =
    async () => []
  getPullRequestReviewThreads: IGitHubSessionService['getPullRequestReviewThreads'] = async () => []
  getIssuesWithLinkedPullRequests: IGitHubSessionService['getIssuesWithLinkedPullRequests'] =
    async () => new Set()
}

registerSingleton(IGitHubSessionService, GitHubSessionService, InstantiationType.Delayed)

class PullRequestIconCache implements IPullRequestIconCache {
  _serviceBrand: undefined
  get: IPullRequestIconCache['get'] = () => undefined
  getEntry: IPullRequestIconCache['getEntry'] = () => undefined
  getState: IPullRequestIconCache['getState'] = () => undefined
  setState: IPullRequestIconCache['setState'] = () => {}
  set: IPullRequestIconCache['set'] = () => {}
}

registerSingleton(IPullRequestIconCache, PullRequestIconCache, InstantiationType.Delayed)

class CloudSandboxTelemetryService implements ICloudSandboxTelemetryService {
  _serviceBrand: undefined
  lifecycle: ICloudSandboxTelemetryService['lifecycle'] = new CloudSandboxLifecycleTelemetry(
    NullTelemetryService
  )
  reportRequest: ICloudSandboxTelemetryService['reportRequest'] = () => {}
  reportDiscovery: ICloudSandboxTelemetryService['reportDiscovery'] = () => {}
  reportProvisioningOutcome: ICloudSandboxTelemetryService['reportProvisioningOutcome'] = () => {}
  reportSessionFeed: ICloudSandboxTelemetryService['reportSessionFeed'] = () => {}
  trackConnection: ICloudSandboxTelemetryService['trackConnection'] = () => ({
    setConnectStage: () => {},
    completeConnect: () => {},
    onConnectionStateChange: () => {},
    recordReceivedFrame: () => {},
    createRequestObserver: () => () => {},
    recordConnectionDiagnostic: () => {},
    setConnectionId: () => {},
    recordSessionAction: () => {},
    observeSessionSubscriptions: () => Disposable.None,
    recordNetworkChange: () => {},
    dispose: () => {}
  })
  reportCredentialRefreshStopped: ICloudSandboxTelemetryService['reportCredentialRefreshStopped'] =
    () => {}
}

registerSingleton(
  ICloudSandboxTelemetryService,
  CloudSandboxTelemetryService,
  InstantiationType.Delayed
)

class CloudSandboxApiService implements ICloudSandboxApiService {
  @Unsupported
  resolveSession: ICloudSandboxApiService['resolveSession'] = unsupported
  _serviceBrand: undefined
  onDidChangeAccount: ICloudSandboxApiService['onDidChangeAccount'] = Event.None
  getAccountKey: ICloudSandboxApiService['getAccountKey'] = async () => undefined
  @Unsupported
  getIdentityToken: ICloudSandboxApiService['getIdentityToken'] = unsupported
  @Unsupported
  sealToken: ICloudSandboxApiService['sealToken'] = unsupported
  @Unsupported
  prepareSandboxAuthentication: ICloudSandboxApiService['prepareSandboxAuthentication'] =
    unsupported
  connectSessionFeed: ICloudSandboxApiService['connectSessionFeed'] = async () => undefined
  @Unsupported
  deleteEnvironment: ICloudSandboxApiService['deleteEnvironment'] = unsupported
  @Unsupported
  reserveSession: ICloudSandboxApiService['reserveSession'] = unsupported
  listModels: ICloudSandboxApiService['listModels'] = async () => ({ models: [] })
  listEnvironments: ICloudSandboxApiService['listEnvironments'] = async () => []
  getCachedEnvironments: ICloudSandboxApiService['getCachedEnvironments'] = () => undefined
  @Unsupported
  deleteTask: ICloudSandboxApiService['deleteTask'] = unsupported
  @Unsupported
  renameTask: ICloudSandboxApiService['renameTask'] = unsupported
  @Unsupported
  setTaskArchived: ICloudSandboxApiService['setTaskArchived'] = unsupported
  invalidateSessionHistory: ICloudSandboxApiService['invalidateSessionHistory'] = () => {}
  clearSessionHistory: ICloudSandboxApiService['clearSessionHistory'] = () => {}
  @Unsupported
  connect: ICloudSandboxApiService['connect'] = unsupported
  @Unsupported
  reconnect: ICloudSandboxApiService['reconnect'] = unsupported
  @Unsupported
  getEnvironment: ICloudSandboxApiService['getEnvironment'] = unsupported
  @Unsupported
  listSessions: ICloudSandboxApiService['listSessions'] = unsupported
  @Unsupported
  createSession: ICloudSandboxApiService['createSession'] = unsupported
  getSessionHistory: ICloudSandboxApiService['getSessionHistory'] = async () => undefined
}

registerSingleton(ICloudSandboxApiService, CloudSandboxApiService, InstantiationType.Delayed)

class CloudSandboxAgentHostService implements ICloudSandboxAgentHostService {
  _serviceBrand: undefined
  @Unsupported
  connect: ICloudSandboxAgentHostService['connect'] = unsupported
  getSealedGitHubToken: ICloudSandboxAgentHostService['getSealedGitHubToken'] = () => undefined
  disconnect: ICloudSandboxAgentHostService['disconnect'] = async () => {}
  @Unsupported
  resolveUserLocalAuthentication: ICloudSandboxAgentHostService['resolveUserLocalAuthentication'] =
    unsupported
  @Unsupported
  refreshSealedGitHubToken: ICloudSandboxAgentHostService['refreshSealedGitHubToken'] = unsupported
}

registerSingleton(
  ICloudSandboxAgentHostService,
  CloudSandboxAgentHostService,
  InstantiationType.Delayed
)

class DevContainerAgentHostService implements IDevContainerAgentHostService {
  _serviceBrand: undefined
  onDidChangeAvailability: IDevContainerAgentHostService['onDidChangeAvailability'] = Event.None
  registerConnector: IDevContainerAgentHostService['registerConnector'] = () => Disposable.None
  isAvailable: IDevContainerAgentHostService['isAvailable'] = async () => false
  @Unsupported
  connect: IDevContainerAgentHostService['connect'] = unsupported
  disconnect: IDevContainerAgentHostService['disconnect'] = async () => {}
  @Unsupported
  showLog: IDevContainerAgentHostService['showLog'] = unsupported
  environments: IDevContainerAgentHostService['environments'] = constObservable([])
  environmentHosts: IDevContainerAgentHostService['environmentHosts'] = constObservable(new Set())
  @Unsupported
  createEnvironment: IDevContainerAgentHostService['createEnvironment'] = unsupported
  @Unsupported
  deleteEnvironment: IDevContainerAgentHostService['deleteEnvironment'] = unsupported
}

registerSingleton(
  IDevContainerAgentHostService,
  DevContainerAgentHostService,
  InstantiationType.Delayed
)

class RemoteAgentHostConnectionCustomizationService implements IRemoteAgentHostConnectionCustomizationService {
  _serviceBrand: undefined
  register: IRemoteAgentHostConnectionCustomizationService['register'] = () => Disposable.None
  get: IRemoteAgentHostConnectionCustomizationService['get'] = () => undefined
}

registerSingleton(
  IRemoteAgentHostConnectionCustomizationService,
  RemoteAgentHostConnectionCustomizationService,
  InstantiationType.Delayed
)

class TunnelAgentHostService implements ITunnelAgentHostService {
  getSelectedServerType: ITunnelAgentHostService['getSelectedServerType'] = () => undefined
  _serviceBrand: undefined
  onDidChangeTunnels: ITunnelAgentHostService['onDidChangeTunnels'] = Event.None
  listTunnels: ITunnelAgentHostService['listTunnels'] = async () => []
  @Unsupported
  getAutoConnectMode: ITunnelAgentHostService['getAutoConnectMode'] = unsupported
  connect: ITunnelAgentHostService['connect'] = async () => {}
  canDeleteTunnels: ITunnelAgentHostService['canDeleteTunnels'] = false
  deleteTunnel: ITunnelAgentHostService['deleteTunnel'] = async () => {}
  disconnect: ITunnelAgentHostService['disconnect'] = async () => {}
  getCachedTunnels: ITunnelAgentHostService['getCachedTunnels'] = () => []
  cacheTunnel: ITunnelAgentHostService['cacheTunnel'] = () => {}
  removeCachedTunnel: ITunnelAgentHostService['removeCachedTunnel'] = () => {}
  isTunnelDismissed: ITunnelAgentHostService['isTunnelDismissed'] = () => false
  getTunnelVisibility: ITunnelAgentHostService['getTunnelVisibility'] = () => ({
    dismissed: [],
    autoConnectSuppressed: []
  })
  dismissTunnel: ITunnelAgentHostService['dismissTunnel'] = () => {}
  clearTunnelDismissal: ITunnelAgentHostService['clearTunnelDismissal'] = () => {}
  isAutoConnectSuppressed: ITunnelAgentHostService['isAutoConnectSuppressed'] = () => false
  suppressAutoConnect: ITunnelAgentHostService['suppressAutoConnect'] = () => {}
  clearAutoConnectSuppression: ITunnelAgentHostService['clearAutoConnectSuppression'] = () => {}
  getAuthProvider: ITunnelAgentHostService['getAuthProvider'] = async () => undefined
}

registerSingleton(ITunnelAgentHostService, TunnelAgentHostService, InstantiationType.Delayed)

class AgentHostFilterService implements IAgentHostFilterService {
  _serviceBrand: undefined
  onDidChange: IAgentHostFilterService['onDidChange'] = Event.None
  onDidChangeDiscovering: IAgentHostFilterService['onDidChangeDiscovering'] = Event.None
  selectedHostId: IAgentHostFilterService['selectedHostId'] = undefined
  selectedHost: IAgentHostFilterService['selectedHost'] = undefined
  hosts: IAgentHostFilterService['hosts'] = []
  isDiscovering: IAgentHostFilterService['isDiscovering'] = false
  setSelectedHostId: IAgentHostFilterService['setSelectedHostId'] = () => {}
  reconnect: IAgentHostFilterService['reconnect'] = async () => {}
  disconnect: IAgentHostFilterService['disconnect'] = async () => {}
  rediscover: IAgentHostFilterService['rediscover'] = async () => false
  registerDiscoveryHandler: IAgentHostFilterService['registerDiscoveryHandler'] = () =>
    Disposable.None
  registerHostGroup: IAgentHostFilterService['registerHostGroup'] = () => Disposable.None
}

registerSingleton(IAgentHostFilterService, AgentHostFilterService, InstantiationType.Delayed)

class CustomViewService implements ICustomViewService {
  _serviceBrand: undefined
  activeCustomView: ICustomViewService['activeCustomView'] = constObservable(undefined)
  activeCustomViewOpen: ICustomViewService['activeCustomViewOpen'] = constObservable(undefined)
  registerCustomView: ICustomViewService['registerCustomView'] = () => Disposable.None
  showCustomView: ICustomViewService['showCustomView'] = () => {}
  hideCustomView: ICustomViewService['hideCustomView'] = () => {}
}

registerSingleton(ICustomViewService, CustomViewService, InstantiationType.Delayed)

class SessionGroupsService implements ISessionGroupsService {
  getPendingNewSessionGroup: ISessionGroupsService['getPendingNewSessionGroup'] = () => undefined
  setDraftSlotGroup: ISessionGroupsService['setDraftSlotGroup'] = () => Disposable.None
  _serviceBrand: undefined
  onDidChange: ISessionGroupsService['onDidChange'] = Event.None
  getGroups: ISessionGroupsService['getGroups'] = () => []
  @Unsupported
  getTree: ISessionGroupsService['getTree'] = unsupported
  getGroup: ISessionGroupsService['getGroup'] = () => undefined
  @Unsupported
  createGroup: ISessionGroupsService['createGroup'] = unsupported
  renameGroup: ISessionGroupsService['renameGroup'] = () => {}
  setGroupIcon: ISessionGroupsService['setGroupIcon'] = () => {}
  setGroupColor: ISessionGroupsService['setGroupColor'] = () => {}
  getSectionAppearance: ISessionGroupsService['getSectionAppearance'] = () => undefined
  setSectionIcon: ISessionGroupsService['setSectionIcon'] = () => {}
  setSectionColor: ISessionGroupsService['setSectionColor'] = () => {}
  moveGroup: ISessionGroupsService['moveGroup'] = () => {}
  getGroupOfSection: ISessionGroupsService['getGroupOfSection'] = () => undefined
  getSectionIdsInGroup: ISessionGroupsService['getSectionIdsInGroup'] = () => []
  getChildIds: ISessionGroupsService['getChildIds'] = () => []
  moveSection: ISessionGroupsService['moveSection'] = () => {}
  deleteGroup: ISessionGroupsService['deleteGroup'] = () => undefined
  restoreGroups: ISessionGroupsService['restoreGroups'] = () => {}
  addToGroup: ISessionGroupsService['addToGroup'] = () => {}
  removeFromGroup: ISessionGroupsService['removeFromGroup'] = () => {}
  getGroupOfSession: ISessionGroupsService['getGroupOfSession'] = () => undefined
  getSessionIdsInGroup: ISessionGroupsService['getSessionIdsInGroup'] = () => []
  isExplicitlyUngrouped: ISessionGroupsService['isExplicitlyUngrouped'] = () => false
  setPendingNewSessionGroup: ISessionGroupsService['setPendingNewSessionGroup'] = () => {}
}

registerSingleton(ISessionGroupsService, SessionGroupsService, InstantiationType.Delayed)

class SessionOpenTelemetryService implements ISessionOpenTelemetryService {
  discard: ISessionOpenTelemetryService['discard'] = () => {}
  _serviceBrand: undefined
  @Unsupported
  withOpenRequest: ISessionOpenTelemetryService['withOpenRequest'] = unsupported
  sessionResolved: ISessionOpenTelemetryService['sessionResolved'] = () => {}
  sessionActivated: ISessionOpenTelemetryService['sessionActivated'] = () => {}
  sessionLoaded: ISessionOpenTelemetryService['sessionLoaded'] = () => {}
  modelBound: ISessionOpenTelemetryService['modelBound'] = () => {}
  modelUnbound: ISessionOpenTelemetryService['modelUnbound'] = () => {}
  modelBindFailed: ISessionOpenTelemetryService['modelBindFailed'] = () => {}
}

registerSingleton(
  ISessionOpenTelemetryService,
  SessionOpenTelemetryService,
  InstantiationType.Delayed
)

class SessionSectionOrderService implements ISessionSectionOrderService {
  _serviceBrand: undefined
  onDidChange: ISessionSectionOrderService['onDidChange'] = Event.None
  resolveOrder: ISessionSectionOrderService['resolveOrder'] = (defaultOrderedIds) => [
    ...defaultOrderedIds
  ]
  reorder: ISessionSectionOrderService['reorder'] = () => {}
  isPromoted: ISessionSectionOrderService['isPromoted'] = () => false
  retain: ISessionSectionOrderService['retain'] = () => {}
  capturePositions: ISessionSectionOrderService['capturePositions'] = (ids) => ({
    ids: [...ids],
    order: [],
    promoted: []
  })
  restorePositions: ISessionSectionOrderService['restorePositions'] = () => {}
  adoptPosition: ISessionSectionOrderService['adoptPosition'] = () => {}
}

registerSingleton(
  ISessionSectionOrderService,
  SessionSectionOrderService,
  InstantiationType.Delayed
)

class SessionsListModelService implements ISessionsListModelService {
  getInboxState: ISessionsListModelService['getInboxState'] = () => undefined
  setInboxState: ISessionsListModelService['setInboxState'] = () => () => {}
  _serviceBrand: undefined
  onDidChange: ISessionsListModelService['onDidChange'] = Event.None
  pinSession: ISessionsListModelService['pinSession'] = () => {}
  unpinSession: ISessionsListModelService['unpinSession'] = () => {}
  unpinSessions: ISessionsListModelService['unpinSessions'] = () => {}
  isSessionPinned: ISessionsListModelService['isSessionPinned'] = () => false
  isSessionListed: ISessionsListModelService['isSessionListed'] = () => true
  showAutomationSessions: ISessionsListModelService['showAutomationSessions'] = () => {}
  showRepliedAutomationSession: ISessionsListModelService['showRepliedAutomationSession'] = () => {}
  hideAutomationSessions: ISessionsListModelService['hideAutomationSessions'] = () => {}
  migrateLegacyReadState: ISessionsListModelService['migrateLegacyReadState'] = () => {}
  getSortKey: ISessionsListModelService['getSortKey'] = () => 0
  getNaturalSortKey: ISessionsListModelService['getNaturalSortKey'] = () => 0
  hasSortOverride: ISessionsListModelService['hasSortOverride'] = () => false
  applySortChanges: ISessionsListModelService['applySortChanges'] = () => {}
  @Unsupported
  getStatusIcon: ISessionsListModelService['getStatusIcon'] = unsupported
}

registerSingleton(ISessionsListModelService, SessionsListModelService, InstantiationType.Delayed)

class SessionsManagementService implements ISessionsManagementService {
  @Unsupported
  configureNewSessionDraft: ISessionsManagementService['configureNewSessionDraft'] = unsupported
  archivedSessionItems: ISessionsManagementService['archivedSessionItems'] = constObservable({
    available: false,
    state: 'idle'
  })
  acquireArchivedSessionItems: ISessionsManagementService['acquireArchivedSessionItems'] = () =>
    Disposable.None
  getRemoteHostLabel: ISessionsManagementService['getRemoteHostLabel'] = () => undefined
  onDidChangeSession: ISessionsManagementService['onDidChangeSession'] = Event.None
  defaultNewSessionSlot: ISessionsManagementService['defaultNewSessionSlot'] = {
    id: 'default',
    newSession: constObservable(undefined),
    createNewSession: unsupported,
    createQuickChat: unsupported,
    discardNewSession: () => {}
  }

  @Unsupported
  createNewSessionSlot: ISessionsManagementService['createNewSessionSlot'] = unsupported
  getNewSessionOwner: ISessionsManagementService['getNewSessionOwner'] = () => undefined
  onDidAcceptNewSessionRequest: ISessionsManagementService['onDidAcceptNewSessionRequest'] =
    Event.None
  onDidDispatchNewSessionRequest: ISessionsManagementService['onDidDispatchNewSessionRequest'] =
    Event.None
  onDidEndNewSessionRequest: ISessionsManagementService['onDidEndNewSessionRequest'] = Event.None
  @Unsupported
  sendRequestInBackground: ISessionsManagementService['sendRequestInBackground'] = unsupported
  @Unsupported
  archiveSessions: ISessionsManagementService['archiveSessions'] = unsupported
  prepareSessionWorktreeCleanup: ISessionsManagementService['prepareSessionWorktreeCleanup'] =
    async () => {}
  @Unsupported
  createCanvasDraft: ISessionsManagementService['createCanvasDraft'] = unsupported
  _serviceBrand: undefined
  getSessions: ISessionsManagementService['getSessions'] = () => []
  getInFlightNewSessionRequests: ISessionsManagementService['getInFlightNewSessionRequests'] =
    () => []
  getInFlightNewSessionRequest: ISessionsManagementService['getInFlightNewSessionRequest'] = () =>
    undefined
  getSessionContextReference: ISessionsManagementService['getSessionContextReference'] = () =>
    undefined
  @Unsupported
  importSession: ISessionsManagementService['importSession'] = unsupported
  getSession: ISessionsManagementService['getSession'] = () => undefined
  resolveSessionResource: ISessionsManagementService['resolveSessionResource'] = async (resource) =>
    resource
  getSessionForChatResource: ISessionsManagementService['getSessionForChatResource'] = () =>
    undefined
  getAllSessionTypes: ISessionsManagementService['getAllSessionTypes'] = () => []
  getAllProviderSessionTypes: ISessionsManagementService['getAllProviderSessionTypes'] = () => []
  getSessionTypesForFolder: ISessionsManagementService['getSessionTypesForFolder'] = () => []
  getQuickChatSessionTypes: ISessionsManagementService['getQuickChatSessionTypes'] = () => []
  isNewSessionTargetAvailable: ISessionsManagementService['isNewSessionTargetAvailable'] = () =>
    false
  getNewSessionTarget: ISessionsManagementService['getNewSessionTarget'] = () => undefined
  isQuickChatTargetAvailable: ISessionsManagementService['isQuickChatTargetAvailable'] = () => false
  resolveWorkspace: ISessionsManagementService['resolveWorkspace'] = () => undefined
  onDidChangeSessionTypes: ISessionsManagementService['onDidChangeSessionTypes'] = Event.None
  onDidChangeSessions: ISessionsManagementService['onDidChangeSessions'] = Event.None
  onDidStartSession: ISessionsManagementService['onDidStartSession'] = Event.None
  onWillSendRequest: ISessionsManagementService['onWillSendRequest'] = Event.None
  onDidSendRequest: ISessionsManagementService['onDidSendRequest'] = Event.None
  onDidArchiveSession: ISessionsManagementService['onDidArchiveSession'] = Event.None
  onDidUnarchiveSession: ISessionsManagementService['onDidUnarchiveSession'] = Event.None
  onDidDeleteSession: ISessionsManagementService['onDidDeleteSession'] = Event.None
  onDidDeleteChat: ISessionsManagementService['onDidDeleteChat'] = Event.None
  onDidRenameChat: ISessionsManagementService['onDidRenameChat'] = Event.None
  onDidRenameSession: ISessionsManagementService['onDidRenameSession'] = Event.None
  onDidReplaceSession: ISessionsManagementService['onDidReplaceSession'] = Event.None
  onDidMoveChat: ISessionsManagementService['onDidMoveChat'] = Event.None
  onDidInvokeChangesetOperation: ISessionsManagementService['onDidInvokeChangesetOperation'] =
    Event.None
  onDidDiscardNewSession: ISessionsManagementService['onDidDiscardNewSession'] = Event.None
  onDidReplaceNewDraftSession: ISessionsManagementService['onDidReplaceNewDraftSession'] =
    Event.None
  newSession: ISessionsManagementService['newSession'] = constObservable(undefined)
  automationSession: ISessionsManagementService['automationSession'] = constObservable(undefined)
  @Unsupported
  createAutomationSession: ISessionsManagementService['createAutomationSession'] = unsupported
  @Unsupported
  createAutomationQuickChat: ISessionsManagementService['createAutomationQuickChat'] = unsupported
  discardAutomationSession: ISessionsManagementService['discardAutomationSession'] = () => {}
  getAutomationSessionConfiguration: ISessionsManagementService['getAutomationSessionConfiguration'] =
    async () => undefined
  supportsAutomationSessionConfiguration: ISessionsManagementService['supportsAutomationSessionConfiguration'] =
    () => false
  usesCombinedNewSessionConfigPicker: ISessionsManagementService['usesCombinedNewSessionConfigPicker'] =
    () => false
  @Unsupported
  createNewSession: ISessionsManagementService['createNewSession'] = unsupported
  @Unsupported
  createQuickChat: ISessionsManagementService['createQuickChat'] = unsupported
  createNewChatInSession: ISessionsManagementService['createNewChatInSession'] = async () =>
    undefined
  @Unsupported
  applyNestedChatWorkspace: ISessionsManagementService['applyNestedChatWorkspace'] = unsupported
  @Unsupported
  forkChatInSession: ISessionsManagementService['forkChatInSession'] = unsupported
  @Unsupported
  createSideChatInSession: ISessionsManagementService['createSideChatInSession'] = unsupported
  discardNewSession: ISessionsManagementService['discardNewSession'] = () => {}
  sendNewChatRequest: ISessionsManagementService['sendNewChatRequest'] = async () => {}
  createAndSendNewChatRequest: ISessionsManagementService['createAndSendNewChatRequest'] =
    async () => undefined
  createAndSendQuickChatRequest: ISessionsManagementService['createAndSendQuickChatRequest'] =
    async () => undefined
  sendRequest: ISessionsManagementService['sendRequest'] = async () => {}
  cancelCurrentRequest: ISessionsManagementService['cancelCurrentRequest'] = async () => {}
  archiveSession: ISessionsManagementService['archiveSession'] = async () => {}
  unarchiveSession: ISessionsManagementService['unarchiveSession'] = async () => {}
  setSessionReadState: ISessionsManagementService['setSessionReadState'] = async () => {}
  markRead: ISessionsManagementService['markRead'] = async () => {}
  markUnread: ISessionsManagementService['markUnread'] = async () => {}
  markAllRead: ISessionsManagementService['markAllRead'] = async () => {}
  deleteSession: ISessionsManagementService['deleteSession'] = async () => {}
  deleteSessions: ISessionsManagementService['deleteSessions'] = async () => {}
  deleteChat: ISessionsManagementService['deleteChat'] = async () => false
  archiveChat: ISessionsManagementService['archiveChat'] = async () => {}
  unarchiveChat: ISessionsManagementService['unarchiveChat'] = async () => {}
  markChatRead: ISessionsManagementService['markChatRead'] = async () => false
  markChatUnread: ISessionsManagementService['markChatUnread'] = async () => false
  markChatsRead: ISessionsManagementService['markChatsRead'] = async () => {}
  listCanvases: ISessionsManagementService['listCanvases'] = async () => []
  @Unsupported
  openCanvas: ISessionsManagementService['openCanvas'] = unsupported
  closeCanvas: ISessionsManagementService['closeCanvas'] = async () => {}
  onDidCloseCanvas: ISessionsManagementService['onDidCloseCanvas'] = Event.None
  observeCanvas: ISessionsManagementService['observeCanvas'] = () => undefined
  observeChatCanvases: ISessionsManagementService['observeChatCanvases'] = () => undefined
  renameChat: ISessionsManagementService['renameChat'] = async () => {}
  renameSession: ISessionsManagementService['renameSession'] = async () => {}
  canMoveChat: ISessionsManagementService['canMoveChat'] = () => false
  @Unsupported
  moveChat: ISessionsManagementService['moveChat'] = unsupported
  canMoveSessionUnder: ISessionsManagementService['canMoveSessionUnder'] = () => false
  @Unsupported
  moveSessionUnder: ISessionsManagementService['moveSessionUnder'] = unsupported
  removeSessionArtifact: ISessionsManagementService['removeSessionArtifact'] = async () => {}
  acquireArtifactIntegration: ISessionsManagementService['acquireArtifactIntegration'] = async () =>
    undefined
}

registerSingleton(ISessionsManagementService, SessionsManagementService, InstantiationType.Delayed)

class SessionsProvidersService implements ISessionsProvidersService {
  batchProviderChanges: ISessionsProvidersService['batchProviderChanges'] = (fn) => fn()
  _serviceBrand: undefined
  onDidChangeProviders: ISessionsProvidersService['onDidChangeProviders'] = Event.None
  registerProvider: ISessionsProvidersService['registerProvider'] = () => Disposable.None
  registerSessionBackend: ISessionsProvidersService['registerSessionBackend'] = () =>
    Disposable.None
  getProviders: ISessionsProvidersService['getProviders'] = () => []
  getProvider: ISessionsProvidersService['getProvider'] = () => undefined
}

registerSingleton(ISessionsProvidersService, SessionsProvidersService, InstantiationType.Delayed)

class SessionsRecentWorkspacesService implements ISessionsRecentWorkspacesService {
  _serviceBrand: undefined
  onDidChangeRecentWorkspaces: ISessionsRecentWorkspacesService['onDidChangeRecentWorkspaces'] =
    Event.None
  onDidRemoveRecentWorkspaces: ISessionsRecentWorkspacesService['onDidRemoveRecentWorkspaces'] =
    Event.None
  isWorkspaceDismissed: ISessionsRecentWorkspacesService['isWorkspaceDismissed'] = () => false
  restoreDismissedWorkspace: ISessionsRecentWorkspacesService['restoreDismissedWorkspace'] =
    () => {}
  @Unsupported
  get historyLoadState(): ISessionsRecentWorkspacesService['historyLoadState'] {
    return unsupported()
  }
  getRecentWorkspaces: ISessionsRecentWorkspacesService['getRecentWorkspaces'] = () => []
  getWorkspaceCatalog: ISessionsRecentWorkspacesService['getWorkspaceCatalog'] = () => []
  addRecentWorkspace: ISessionsRecentWorkspacesService['addRecentWorkspace'] = () => {}
  removeRecentWorkspace: ISessionsRecentWorkspacesService['removeRecentWorkspace'] = () => {}
  clearCheckedWorkspace: ISessionsRecentWorkspacesService['clearCheckedWorkspace'] = () => {}
  isNoWorkspaceChecked: ISessionsRecentWorkspacesService['isNoWorkspaceChecked'] = () => false
  checkNoWorkspace: ISessionsRecentWorkspacesService['checkNoWorkspace'] = () => {}
}

registerSingleton(
  ISessionsRecentWorkspacesService,
  SessionsRecentWorkspacesService,
  InstantiationType.Delayed
)

class SessionsService implements ISessionsService {
  _serviceBrand: undefined
  @Unsupported
  get gridHost(): ISessionsService['gridHost'] {
    return unsupported()
  }

  panes: ISessionsService['panes'] = constObservable([])
  slotPanes: ISessionsService['slotPanes'] = constObservable([])
  activePane: ISessionsService['activePane'] = constObservable(undefined)
  activatePane: ISessionsService['activatePane'] = () => {}
  closePane: ISessionsService['closePane'] = () => {}
  collapseToPane: ISessionsService['collapseToPane'] = () => {}
  focusPaneInDirection: ISessionsService['focusPaneInDirection'] = () => {}
  movePaneInDirection: ISessionsService['movePaneInDirection'] = () => {}
  resizePaneInDirection: ISessionsService['resizePaneInDirection'] = () => {}
  getPaneOfHost: ISessionsService['getPaneOfHost'] = () => undefined
  isActivePane: ISessionsService['isActivePane'] = () => false
  isDetachedPane: ISessionsService['isDetachedPane'] = () => false
  initialRestoreComplete: ISessionsService['initialRestoreComplete'] = constObservable(false)
  navigationRequest: ISessionsService['navigationRequest'] = constObservable(undefined)
  onDidToggleSessionStickiness: ISessionsService['onDidToggleSessionStickiness'] = Event.None
  @Unsupported
  getRecentlyOpenedSessions: ISessionsService['getRecentlyOpenedSessions'] = unsupported
  showSession: ISessionsService['showSession'] = () => {}
  openSession: ISessionsService['openSession'] = async () => {}
  openSessionToSide: ISessionsService['openSessionToSide'] = async () => {}
  openChatToSide: ISessionsService['openChatToSide'] = async () => {}
  canOpenSession: ISessionsService['canOpenSession'] = async () => false
  openChat: ISessionsService['openChat'] = async () => {}
  @Unsupported
  moveChatToGrid: ISessionsService['moveChatToGrid'] = unsupported
  @Unsupported
  detachChat: ISessionsService['detachChat'] = unsupported
  @Unsupported
  attachChat: ISessionsService['attachChat'] = unsupported
  closeChat: ISessionsService['closeChat'] = async () => {}
  reopenLastClosedItem: ISessionsService['reopenLastClosedItem'] = async () => {}
  @Unsupported
  openNewSession: ISessionsService['openNewSession'] = unsupported
  openQuickChat: ISessionsService['openQuickChat'] = () => undefined
  openNewChatInSession: ISessionsService['openNewChatInSession'] = async () => {}
  unsetNewSession: ISessionsService['unsetNewSession'] = () => {}
  insertAt: ISessionsService['insertAt'] = () => {}
  openSessionsAt: ISessionsService['openSessionsAt'] = async () => {}
  openSessionInSlot: ISessionsService['openSessionInSlot'] = async () => {}
  openSessionsInGrid: ISessionsService['openSessionsInGrid'] = async () => {}
  openChatsInGrid: ISessionsService['openChatsInGrid'] = async () => {}
  openMovedChats: ISessionsService['openMovedChats'] = async () => {}
  arrangeSessions: ISessionsService['arrangeSessions'] = () => {}
  toggleSessionStickiness: ISessionsService['toggleSessionStickiness'] = () => {}
  closeSession: ISessionsService['closeSession'] = () => {}
  closeAllSessions: ISessionsService['closeAllSessions'] = () => {}
  focusActiveSession: ISessionsService['focusActiveSession'] = () => {}
  hideChatFromGrid: ISessionsService['hideChatFromGrid'] = () => Disposable.None
  submitNewSessionInput: ISessionsService['submitNewSessionInput'] = async () => false
  restoreVisibleSessions: ISessionsService['restoreVisibleSessions'] = async () => {}
  openPreviousSession: ISessionsService['openPreviousSession'] = async () => {}
  openNextSession: ISessionsService['openNextSession'] = async () => {}
  registerSavedDraftOpener: ISessionsService['registerSavedDraftOpener'] = () => Disposable.None
  setCurrentDraftId: ISessionsService['setCurrentDraftId'] = () => {}
}

registerSingleton(ISessionsService, SessionsService, InstantiationType.Delayed)

class SessionsWindowUsageService implements ISessionsWindowUsageService {
  _serviceBrand: undefined
  hadPriorWindowOpen: ISessionsWindowUsageService['hadPriorWindowOpen'] = false
  windowOpenCount: ISessionsWindowUsageService['windowOpenCount'] = 0
}

registerSingleton(
  ISessionsWindowUsageService,
  SessionsWindowUsageService,
  InstantiationType.Delayed
)

class SessionChangesStatsCache implements ISessionChangesStatsCache {
  _serviceBrand: undefined
  get: ISessionChangesStatsCache['get'] = () => undefined
  set: ISessionChangesStatsCache['set'] = () => {}
}

registerSingleton(ISessionChangesStatsCache, SessionChangesStatsCache, InstantiationType.Delayed)

class SplashStorageService implements ISplashStorageService {
  _serviceBrand: undefined

  @Unsupported
  saveWindowSplash = unsupported
}

registerSingleton(ISplashStorageService, SplashStorageService, InstantiationType.Delayed)

class McpDevModeDebugging implements IMcpDevModeDebugging {
  _serviceBrand: undefined

  @Unsupported
  transform: IMcpDevModeDebugging['transform'] = unsupported
}

registerSingleton(IMcpDevModeDebugging, McpDevModeDebugging, InstantiationType.Delayed)

class WSLRemoteAgentHostService implements IWSLRemoteAgentHostService {
  @Unsupported
  terminateDistro: IWSLRemoteAgentHostService['terminateDistro'] = unsupported
  _serviceBrand: undefined

  onDidChangeConnections: IWSLRemoteAgentHostService['onDidChangeConnections'] = Event.None
  onDidReportConnectProgress: IWSLRemoteAgentHostService['onDidReportConnectProgress'] = Event.None
  connections: IWSLRemoteAgentHostService['connections'] = []
  isWSLAvailable: IWSLRemoteAgentHostService['isWSLAvailable'] = async () => false
  listDistros: IWSLRemoteAgentHostService['listDistros'] = async () => []
  listRunningDistros: IWSLRemoteAgentHostService['listRunningDistros'] = async () => []
  @Unsupported
  connect: IWSLRemoteAgentHostService['connect'] = unsupported
  disconnect: IWSLRemoteAgentHostService['disconnect'] = async () => {}
  @Unsupported
  reconnect: IWSLRemoteAgentHostService['reconnect'] = unsupported
  getCachedDistros: IWSLRemoteAgentHostService['getCachedDistros'] = () => []
  cacheDistro: IWSLRemoteAgentHostService['cacheDistro'] = () => {}
}

registerSingleton(IWSLRemoteAgentHostService, WSLRemoteAgentHostService, InstantiationType.Delayed)

class SessionWorktreeCleanupService implements ISessionWorktreeCleanupService {
  cleanupOperations: ISessionWorktreeCleanupService['cleanupOperations'] = constObservable([])
  isSchedulingCleanup: ISessionWorktreeCleanupService['isSchedulingCleanup'] =
    constObservable(false)
  _serviceBrand: ISessionWorktreeCleanupService['_serviceBrand']
  suggestion: ISessionWorktreeCleanupService['suggestion'] = constObservable(undefined)
  activate: ISessionWorktreeCleanupService['activate'] = async () => {}
  refresh: ISessionWorktreeCleanupService['refresh'] = async () => {}
  suppressForWindow: ISessionWorktreeCleanupService['suppressForWindow'] = () => {}
  setAvailableDiskSpace: ISessionWorktreeCleanupService['setAvailableDiskSpace'] = () => {}
  getWorktrees: ISessionWorktreeCleanupService['getWorktrees'] = async () => []
  refreshPendingCleanup: ISessionWorktreeCleanupService['refreshPendingCleanup'] = async () => []
  @Unsupported
  cleanupWorktrees: ISessionWorktreeCleanupService['cleanupWorktrees'] = unsupported
  canForceCleanup: ISessionWorktreeCleanupService['canForceCleanup'] = () => false
  @Unsupported
  forceCleanupWorktrees: ISessionWorktreeCleanupService['forceCleanupWorktrees'] = unsupported
}

registerSingleton(
  ISessionWorktreeCleanupService,
  SessionWorktreeCleanupService,
  InstantiationType.Delayed
)

class SessionEditorWorkingSetService implements ISessionEditorWorkingSetService {
  registerStashedEditorsProvider: ISessionEditorWorkingSetService['registerStashedEditorsProvider'] =
    () => Disposable.None
  takeEditorsFor: ISessionEditorWorkingSetService['takeEditorsFor'] = () => undefined
  _serviceBrand: ISessionEditorWorkingSetService['_serviceBrand']
  restoreState: ISessionEditorWorkingSetService['restoreState']
  setCurrentOwner: ISessionEditorWorkingSetService['setCurrentOwner']
  registerEditorToRetain: ISessionEditorWorkingSetService['registerEditorToRetain']
  shouldRetainEditor: ISessionEditorWorkingSetService['shouldRetainEditor']
  @Unsupported
  beginApply: ISessionEditorWorkingSetService['beginApply'] = unsupported
  @Unsupported
  beginRestore: ISessionEditorWorkingSetService['beginRestore'] = unsupported

  constructor() {
    const restoreState = observableValue<
      ReturnType<ISessionEditorWorkingSetService['restoreState']['get']>
    >('sessionEditorWorkingSetRestoreState', {
      owner: undefined,
      restoring: false,
      applying: false
    })
    const retainedEditors = new WeakMap<
      Parameters<ISessionEditorWorkingSetService['registerEditorToRetain']>[0],
      number
    >()
    this.restoreState = restoreState
    this.setCurrentOwner = (owner) => {
      restoreState.set({ owner, restoring: false, applying: false }, undefined)
    }
    this.registerEditorToRetain = (input) => {
      retainedEditors.set(input, (retainedEditors.get(input) ?? 0) + 1)
      return toDisposable(() => {
        const count = retainedEditors.get(input) ?? 0
        if (count <= 1) {
          retainedEditors.delete(input)
        } else {
          retainedEditors.set(input, count - 1)
        }
      })
    }
    this.shouldRetainEditor = (input) => retainedEditors.has(input)
  }
}

registerSingleton(
  ISessionEditorWorkingSetService,
  SessionEditorWorkingSetService,
  InstantiationType.Delayed
)

class ConnectionDiagnosticsService implements IConnectionDiagnosticsService {
  _serviceBrand: IConnectionDiagnosticsService['_serviceBrand']
  onDidChangeHostManagement: IConnectionDiagnosticsService['onDidChangeHostManagement'] = Event.None
  @Unsupported
  getSnapshot: IConnectionDiagnosticsService['getSnapshot'] = unsupported
  getHostManagementState: IConnectionDiagnosticsService['getHostManagementState'] = () => ({
    hosts: [],
    isDiscovering: false
  })
  @Unsupported
  runHostAction: IConnectionDiagnosticsService['runHostAction'] = unsupported
  rediscover: IConnectionDiagnosticsService['rediscover'] = async () => false
  trackDiscovery: IConnectionDiagnosticsService['trackDiscovery'] = (_trigger, discover) =>
    discover(() => {})
  recordHostAction: IConnectionDiagnosticsService['recordHostAction'] = () => {}
}

registerSingleton(
  IConnectionDiagnosticsService,
  ConnectionDiagnosticsService,
  InstantiationType.Delayed
)

class RemoteSessionService implements IRemoteSessionService {
  getHostRejections: IRemoteSessionService['getHostRejections'] = () => []
  _serviceBrand: IRemoteSessionService['_serviceBrand']
  listHosts: IRemoteSessionService['listHosts'] = () => []
  @Unsupported
  createSession: IRemoteSessionService['createSession'] = unsupported
}

registerSingleton(IRemoteSessionService, RemoteSessionService, InstantiationType.Delayed)

class RemoteSessionChatService implements IRemoteSessionChatService {
  _serviceBrand: IRemoteSessionChatService['_serviceBrand']
  @Unsupported
  acquire: IRemoteSessionChatService['acquire'] = unsupported
}

registerSingleton(IRemoteSessionChatService, RemoteSessionChatService, InstantiationType.Delayed)

class SessionComparisonViewService implements ISessionComparisonViewService {
  _serviceBrand: ISessionComparisonViewService['_serviceBrand']
  @Unsupported
  open: ISessionComparisonViewService['open'] = unsupported
}

registerSingleton(
  ISessionComparisonViewService,
  SessionComparisonViewService,
  InstantiationType.Delayed
)

class AICustomizationMcpServerCountService implements IAICustomizationMcpServerCountService {
  _serviceBrand: IAICustomizationMcpServerCountService['_serviceBrand']
  count: IAICustomizationMcpServerCountService['count'] = constObservable(0)
}

registerSingleton(
  IAICustomizationMcpServerCountService,
  AICustomizationMcpServerCountService,
  InstantiationType.Delayed
)

class McpWorkspaceInstallTargetService implements IMcpWorkspaceInstallTargetService {
  _serviceBrand: IMcpWorkspaceInstallTargetService['_serviceBrand']
  getTargets: IMcpWorkspaceInstallTargetService['getTargets'] = () => []
}

registerSingleton(
  IMcpWorkspaceInstallTargetService,
  McpWorkspaceInstallTargetService,
  InstantiationType.Delayed
)

class SessionComparisonService implements ISessionComparisonService {
  getParticipantForChat: ISessionComparisonService['getParticipantForChat'] = () => undefined
  _serviceBrand: ISessionComparisonService['_serviceBrand']
  comparisons: ISessionComparisonService['comparisons'] = constObservable([])
  @Unsupported
  startComparison: ISessionComparisonService['startComparison'] = unsupported
  getComparison: ISessionComparisonService['getComparison'] = () => undefined
  getComparisonForSession: ISessionComparisonService['getComparisonForSession'] = () => undefined
  cancelComparison: ISessionComparisonService['cancelComparison'] = () => {}
  archiveComparison: ISessionComparisonService['archiveComparison'] = () => {}
  @Unsupported
  restoreComparison: ISessionComparisonService['restoreComparison'] = unsupported
  @Unsupported
  selectAttempt: ISessionComparisonService['selectAttempt'] = unsupported
  @Unsupported
  submitVerdict: ISessionComparisonService['submitVerdict'] = unsupported
  canRetryJudge: ISessionComparisonService['canRetryJudge'] = () => false
  @Unsupported
  retryJudge: ISessionComparisonService['retryJudge'] = unsupported
  @Unsupported
  setSynthesisPlan: ISessionComparisonService['setSynthesisPlan'] = unsupported
  @Unsupported
  synthesize: ISessionComparisonService['synthesize'] = unsupported
}

registerSingleton(ISessionComparisonService, SessionComparisonService, InstantiationType.Delayed)

class CustomizationMarketplaceService implements ICustomizationMarketplaceService {
  _serviceBrand: ICustomizationMarketplaceService['_serviceBrand']
  sources: ICustomizationMarketplaceService['sources'] = []
  allSources: ICustomizationMarketplaceService['allSources'] = this.sources
  onDidChangeSources: ICustomizationMarketplaceService['onDidChangeSources'] = Event.None
  query: ICustomizationMarketplaceService['query'] = async () => ({ items: [], total: 0 })
  getSourceRecoveryAction: ICustomizationMarketplaceService['getSourceRecoveryAction'] = () =>
    undefined
}

registerSingleton(
  IPlatformCustomizationMarketplaceService,
  CustomizationMarketplaceService,
  InstantiationType.Delayed
)
registerSingleton(
  ICustomizationMarketplaceService,
  CustomizationMarketplaceService,
  InstantiationType.Delayed
)

class CopilotConnectorsService implements ICopilotConnectorsService {
  _serviceBrand: ICopilotConnectorsService['_serviceBrand']
  onDidChange: ICopilotConnectorsService['onDidChange'] = Event.None
  onDidChangeAccount: ICopilotConnectorsService['onDidChangeAccount'] = Event.None
  onDidDisconnect: ICopilotConnectorsService['onDidDisconnect'] = Event.None
  account: ICopilotConnectorsService['account'] = undefined
  connectors: ICopilotConnectorsService['connectors'] = []
  connectionStateKnown: ICopilotConnectorsService['connectionStateKnown'] = false
  connectedMcpServers: ICopilotConnectorsService['connectedMcpServers'] = []
  authorizationRequired: ICopilotConnectorsService['authorizationRequired'] = false
  @Unsupported
  signIn: ICopilotConnectorsService['signIn'] = unsupported
  @Unsupported
  authorize: ICopilotConnectorsService['authorize'] = unsupported
  getConnectors: ICopilotConnectorsService['getConnectors'] = async () => this.connectors
  getConnectorsSnapshot: ICopilotConnectorsService['getConnectorsSnapshot'] = async () => ({
    connectors: this.connectors,
    cacheToken: CancellationToken.None
  })
  refresh: ICopilotConnectorsService['refresh'] = async () => this.connectors
  refreshAgentHostSessions: ICopilotConnectorsService['refreshAgentHostSessions'] = async () => {}
  @Unsupported
  checkConnection: ICopilotConnectorsService['checkConnection'] = unsupported
  @Unsupported
  connect: ICopilotConnectorsService['connect'] = unsupported
  @Unsupported
  disconnect: ICopilotConnectorsService['disconnect'] = unsupported
}

registerSingleton(ICopilotConnectorsService, CopilotConnectorsService, InstantiationType.Delayed)

class CustomizationMarketplaceInstallService implements ICustomizationMarketplaceInstallService {
  _serviceBrand: ICustomizationMarketplaceInstallService['_serviceBrand']
  onDidChange: ICustomizationMarketplaceInstallService['onDidChange'] = Event.None
  installations: ICustomizationMarketplaceInstallService['installations'] = constObservable({
    installations: [],
    findByResource: () => undefined,
    findByTarget: () => undefined
  })
  findInstallation: ICustomizationMarketplaceInstallService['findInstallation'] = () => undefined
  getInstallState: ICustomizationMarketplaceInstallService['getInstallState'] = () => ({
    kind: 'unavailable',
    message: 'Customization installation is not available.'
  })
  @Unsupported
  install: ICustomizationMarketplaceInstallService['install'] = unsupported
  @Unsupported
  repair: ICustomizationMarketplaceInstallService['repair'] = unsupported
  cancelConnectorOperation: ICustomizationMarketplaceInstallService['cancelConnectorOperation'] =
    () => {}
  @Unsupported
  uninstall: ICustomizationMarketplaceInstallService['uninstall'] = unsupported
}

registerSingleton(
  ICustomizationMarketplaceInstallService,
  CustomizationMarketplaceInstallService,
  InstantiationType.Delayed
)

class ChatTerminalOutputTextModelService implements IChatTerminalOutputTextModelService {
  _serviceBrand: IChatTerminalOutputTextModelService['_serviceBrand']
  canResolve: IChatTerminalOutputTextModelService['canResolve'] = async () => false
  provideTextContent: IChatTerminalOutputTextModelService['provideTextContent'] = async () => null
}

registerSingleton(
  IChatTerminalOutputTextModelService,
  ChatTerminalOutputTextModelService,
  InstantiationType.Delayed
)

class ChatHarnessSwitchFeedbackSurveyService implements IChatHarnessSwitchFeedbackSurveyService {
  _serviceBrand: IChatHarnessSwitchFeedbackSurveyService['_serviceBrand']
  @Unsupported
  prompt: IChatHarnessSwitchFeedbackSurveyService['prompt'] = unsupported
}

registerSingleton(
  IChatHarnessSwitchFeedbackSurveyService,
  ChatHarnessSwitchFeedbackSurveyService,
  InstantiationType.Delayed
)

class AgentPluginEnablementService implements IAgentPluginEnablementService {
  _serviceBrand: IAgentPluginEnablementService['_serviceBrand']
  readEnabled: IAgentPluginEnablementService['readEnabled']
  readProfileEnabled: IAgentPluginEnablementService['readProfileEnabled']
  setEnabled: IAgentPluginEnablementService['setEnabled']
  remove: IAgentPluginEnablementService['remove']
  @Unsupported
  copyEnablement: IAgentPluginEnablementService['copyEnablement'] = unsupported

  constructor() {
    const state = observableValue('agentPluginEnablement', {
      profile: new Map<string, ContributionEnablementState>(),
      workspace: new Map<string, ContributionEnablementState>()
    })
    this.readEnabled = (key, reader) => {
      const { profile, workspace } = state.read(reader)
      return workspace.get(key) ?? profile.get(key) ?? ContributionEnablementState.EnabledProfile
    }
    this.readProfileEnabled = (key, reader) =>
      state.read(reader).profile.get(key) !== ContributionEnablementState.DisabledProfile
    this.setEnabled = (key, value, tx) => {
      const { profile, workspace } = state.get()
      if (
        value === ContributionEnablementState.EnabledWorkspace ||
        value === ContributionEnablementState.DisabledWorkspace
      ) {
        state.set({ profile, workspace: new Map(workspace).set(key, value) }, tx)
      } else {
        const updatedWorkspace = new Map(workspace)
        updatedWorkspace.delete(key)
        state.set({ profile: new Map(profile).set(key, value), workspace: updatedWorkspace }, tx)
      }
    }
    this.remove = (key) => {
      const { profile, workspace } = state.get()
      const updatedProfile = new Map(profile)
      const updatedWorkspace = new Map(workspace)
      updatedProfile.delete(key)
      updatedWorkspace.delete(key)
      state.set({ profile: updatedProfile, workspace: updatedWorkspace }, undefined)
    }
  }
}

registerSingleton(
  IAgentPluginEnablementService,
  AgentPluginEnablementService,
  InstantiationType.Delayed
)

class CustomizationMigrationTelemetryService implements ICustomizationMigrationTelemetryService {
  _serviceBrand: ICustomizationMigrationTelemetryService['_serviceBrand']
  hintComputed: ICustomizationMigrationTelemetryService['hintComputed'] = () => {}
  hintShown: ICustomizationMigrationTelemetryService['hintShown'] = () => {}
  hintClicked: ICustomizationMigrationTelemetryService['hintClicked'] = () => {}
  pageShown: ICustomizationMigrationTelemetryService['pageShown'] = () => {}
  actionClicked: ICustomizationMigrationTelemetryService['actionClicked'] = () => {}
  migrationClicked: ICustomizationMigrationTelemetryService['migrationClicked'] = () => {}
  migrationCompleted: ICustomizationMigrationTelemetryService['migrationCompleted'] = () => {}
  prepareAgentMigrationResult: ICustomizationMigrationTelemetryService['prepareAgentMigrationResult'] =
    () => Disposable.None
  bindAgentMigrationSession: ICustomizationMigrationTelemetryService['bindAgentMigrationSession'] =
    () => {}
  reportAgentMigrationResult: ICustomizationMigrationTelemetryService['reportAgentMigrationResult'] =
    async () => {}
}

registerSingleton(
  ICustomizationMigrationTelemetryService,
  CustomizationMigrationTelemetryService,
  InstantiationType.Delayed
)

class CustomizationsTelemetryService implements ICustomizationsTelemetryService {
  _serviceBrand: ICustomizationsTelemetryService['_serviceBrand']
  reportNewSession: ICustomizationsTelemetryService['reportNewSession'] = () => {}
}

registerSingleton(
  ICustomizationsTelemetryService,
  CustomizationsTelemetryService,
  InstantiationType.Delayed
)

class ChatMicrosoftSignInProbeService implements IChatMicrosoftSignInProbeService {
  _serviceBrand: IChatMicrosoftSignInProbeService['_serviceBrand']
  offerMicrosoftSignIn: IChatMicrosoftSignInProbeService['offerMicrosoftSignIn'] =
    constObservable(false)
  notifySignInShown: IChatMicrosoftSignInProbeService['notifySignInShown'] = () => {}
}

registerSingleton(
  IChatMicrosoftSignInProbeService,
  ChatMicrosoftSignInProbeService,
  InstantiationType.Delayed
)

class ChatUserInteractionOTelService implements IChatUserInteractionOTelService {
  _serviceBrand: IChatUserInteractionOTelService['_serviceBrand']
  begin: IChatUserInteractionOTelService['begin']
  report: IChatUserInteractionOTelService['report'] = () => {}
  flush: IChatUserInteractionOTelService['flush']

  constructor() {
    let started = 0
    this.begin = () => ({ rendererId: 'standalone', interactionOrdinal: ++started })
    this.flush = async () => ({ schemaVersion: 1, started, completed: 0, failed: 0 })
  }
}

registerSingleton(
  IChatUserInteractionOTelService,
  ChatUserInteractionOTelService,
  InstantiationType.Delayed
)

class CloudSandboxModelCatalogService implements ICloudSandboxModelCatalogService {
  _serviceBrand: ICloudSandboxModelCatalogService['_serviceBrand']
  onDidChange: ICloudSandboxModelCatalogService['onDidChange'] = Event.None
  catalog: ICloudSandboxModelCatalogService['catalog'] = undefined
  load: ICloudSandboxModelCatalogService['load'] = () => {}
}

registerSingleton(
  ICloudSandboxModelCatalogService,
  CloudSandboxModelCatalogService,
  InstantiationType.Delayed
)

class MissionControlEnvironmentService implements IMissionControlEnvironmentService {
  discoveredOnlineHostIds: IMissionControlEnvironmentService['discoveredOnlineHostIds'] =
    constObservable(new Set())
  ownEnvironmentId: IMissionControlEnvironmentService['ownEnvironmentId'] =
    constObservable(undefined)
  _serviceBrand: IMissionControlEnvironmentService['_serviceBrand']
  hosts: IMissionControlEnvironmentService['hosts'] = constObservable([])
  accountKey: IMissionControlEnvironmentService['accountKey'] = undefined
  enabled: IMissionControlEnvironmentService['enabled'] = false
  initialize: IMissionControlEnvironmentService['initialize'] = async () => {}
  refresh: IMissionControlEnvironmentService['refresh'] = async () => {}
  @Unsupported
  connect: IMissionControlEnvironmentService['connect'] = unsupported
  disconnect: IMissionControlEnvironmentService['disconnect'] = async () => {}
  @Unsupported
  delete: IMissionControlEnvironmentService['delete'] = unsupported
  setDisplayName: IMissionControlEnvironmentService['setDisplayName'] = () => {}
}

registerSingleton(
  IMissionControlEnvironmentService,
  MissionControlEnvironmentService,
  InstantiationType.Delayed
)

class MissionControlSharingService implements IMissionControlSharingService {
  _serviceBrand: IMissionControlSharingService['_serviceBrand']
  state: IMissionControlSharingService['state'] = constObservable('disabled')
  @Unsupported
  setEnabled: IMissionControlSharingService['setEnabled'] = unsupported
  setProjectFolders: IMissionControlSharingService['setProjectFolders'] = () => {}
  environmentName: IMissionControlSharingService['environmentName'] = constObservable(undefined)
  @Unsupported
  setEnvironmentName: IMissionControlSharingService['setEnvironmentName'] = unsupported
}

registerSingleton(
  IMissionControlSharingService,
  MissionControlSharingService,
  InstantiationType.Delayed
)

class RemoteAgentHostAuthenticationService implements IRemoteAgentHostAuthenticationService {
  _serviceBrand: IRemoteAgentHostAuthenticationService['_serviceBrand']
  @Unsupported
  acquire: IRemoteAgentHostAuthenticationService['acquire'] = unsupported
}

registerSingleton(
  IRemoteAgentHostAuthenticationService,
  RemoteAgentHostAuthenticationService,
  InstantiationType.Delayed
)

class McpCopilotGlobalConfigurationService implements IMcpCopilotGlobalConfigurationService {
  _serviceBrand: IMcpCopilotGlobalConfigurationService['_serviceBrand']
  getConfigurationResource: IMcpCopilotGlobalConfigurationService['getConfigurationResource'] =
    async () => undefined
}

registerSingleton(
  IMcpCopilotGlobalConfigurationService,
  McpCopilotGlobalConfigurationService,
  InstantiationType.Delayed
)

class OnboardingTryoutService implements IOnboardingTryoutService {
  _serviceBrand: IOnboardingTryoutService['_serviceBrand']
  onDidChange: IOnboardingTryoutService['onDidChange'] = Event.None
  getTryout: IOnboardingTryoutService['getTryout'] = () => undefined
  getTryouts: IOnboardingTryoutService['getTryouts'] = () => []
  getAvailability: IOnboardingTryoutService['getAvailability'] = () => ({ kind: 'hidden' })
  @Unsupported
  run: IOnboardingTryoutService['run'] = unsupported
}

registerSingleton(IOnboardingTryoutService, OnboardingTryoutService, InstantiationType.Delayed)

class CodexContinuationService implements ICodexContinuationService {
  _serviceBrand: ICodexContinuationService['_serviceBrand']
  candidate: ICodexContinuationService['candidate'] = constObservable(undefined)
  revision: ICodexContinuationService['revision'] = constObservable(0)
  isVisible: ICodexContinuationService['isVisible'] = constObservable(false)
  trackVisibility: ICodexContinuationService['trackVisibility'] = () => Disposable.None
  setActiveSession: ICodexContinuationService['setActiveSession'] = () => {}
  setSelectableModels: ICodexContinuationService['setSelectableModels'] = () => {}
  refresh: ICodexContinuationService['refresh'] = () => {}
  showPreview: ICodexContinuationService['showPreview'] = async () => false
  endPreview: ICodexContinuationService['endPreview'] = () => {}
  resolve: ICodexContinuationService['resolve'] = async () => undefined
  wouldShow: ICodexContinuationService['wouldShow'] = async () => false
  reservePresentation: ICodexContinuationService['reservePresentation'] = async () => false
  releasePresentation: ICodexContinuationService['releasePresentation'] = async () => {}
  markVisible: ICodexContinuationService['markVisible'] = async () => false
  ownsEpisode: ICodexContinuationService['ownsEpisode'] = () => false
  dismiss: ICodexContinuationService['dismiss'] = () => {}
  disable: ICodexContinuationService['disable'] = async () => {}
  complete: ICodexContinuationService['complete'] = async () => {}
  log: ICodexContinuationService['log'] = () => {}
}

registerSingleton(ICodexContinuationService, CodexContinuationService, InstantiationType.Delayed)

class ExperimentalSettingsService extends Disposable implements IExperimentalSettingsService {
  onDidRequestKeys: IExperimentalSettingsService['onDidRequestKeys'] = Event.None
  requestKeys: IExperimentalSettingsService['requestKeys'] = () => {}
  getRequestedKeys: IExperimentalSettingsService['getRequestedKeys'] = () => new Set()
  _serviceBrand: IExperimentalSettingsService['_serviceBrand']
  onDidChangeAssignments: IExperimentalSettingsService['onDidChangeAssignments']
  hasAssignment: IExperimentalSettingsService['hasAssignment']
  setAssignment: IExperimentalSettingsService['setAssignment']

  constructor() {
    super()
    const assignments = new Set<string>()
    const onDidChangeAssignments = this._register(new Emitter<ReadonlySet<string>>())
    this.onDidChangeAssignments = onDidChangeAssignments.event
    this.hasAssignment = (setting) => assignments.has(setting)
    this.setAssignment = (setting, assigned) => {
      if (assignments.has(setting) === assigned) {
        return
      }
      if (assigned) {
        assignments.add(setting)
      } else {
        assignments.delete(setting)
      }
      onDidChangeAssignments.fire(new Set([setting]))
    }
  }
}

registerSingleton(
  IExperimentalSettingsService,
  ExperimentalSettingsService,
  InstantiationType.Delayed
)

class ManagedSettingsPresentationService implements IManagedSettingsPresentationService {
  _serviceBrand: IManagedSettingsPresentationService['_serviceBrand']
  onDidChange: IManagedSettingsPresentationService['onDidChange'] = Event.None
  getValue: IManagedSettingsPresentationService['getValue'] = () => undefined
}

registerSingleton(
  IManagedSettingsPresentationService,
  ManagedSettingsPresentationService,
  InstantiationType.Delayed
)

class ManagedSettingsUpdateService implements IManagedSettingsUpdateService {
  _serviceBrand: IManagedSettingsUpdateService['_serviceBrand']
  updateInfo: IManagedSettingsUpdateService['updateInfo'] = constObservable(undefined)
}

registerSingleton(
  IManagedSettingsUpdateService,
  ManagedSettingsUpdateService,
  InstantiationType.Delayed
)

class AgentHostAdvertisedAuthenticationResolver implements IAgentHostAdvertisedAuthenticationResolver {
  _serviceBrand: IAgentHostAdvertisedAuthenticationResolver['_serviceBrand']
  @Unsupported
  createResolver: IAgentHostAdvertisedAuthenticationResolver['createResolver'] = unsupported
  takePendingSessionRemovals: IAgentHostAdvertisedAuthenticationResolver['takePendingSessionRemovals'] =
    () => []
}

registerSingleton(
  IAgentHostAdvertisedAuthenticationResolver,
  AgentHostAdvertisedAuthenticationResolver,
  InstantiationType.Delayed
)

class AgentHostMcpAppToolsService implements IAgentHostMcpAppToolsService {
  _serviceBrand: IAgentHostMcpAppToolsService['_serviceBrand']
  @Unsupported
  acquire: IAgentHostMcpAppToolsService['acquire'] = unsupported
  registerApp: IAgentHostMcpAppToolsService['registerApp'] = () => Disposable.None
  getToolDefinitions: IAgentHostMcpAppToolsService['getToolDefinitions'] = () => constObservable([])
  getTool: IAgentHostMcpAppToolsService['getTool'] = () => undefined
  getToolSessionResource: IAgentHostMcpAppToolsService['getToolSessionResource'] = (
    sessionResource
  ) => sessionResource
}

registerSingleton(
  IAgentHostMcpAppToolsService,
  AgentHostMcpAppToolsService,
  InstantiationType.Delayed
)

class AgentHostMcpOAuthMetadataService implements IAgentHostMcpOAuthMetadataService {
  _serviceBrand: IAgentHostMcpOAuthMetadataService['_serviceBrand']
  @Unsupported
  fetch: IAgentHostMcpOAuthMetadataService['fetch'] = unsupported
  @Unsupported
  resolveResource: IAgentHostMcpOAuthMetadataService['resolveResource'] = unsupported
}

registerSingleton(
  IAgentHostMcpOAuthMetadataService,
  AgentHostMcpOAuthMetadataService,
  InstantiationType.Delayed
)

class AgentHostPolicyContinuationPresenter implements IAgentHostPolicyContinuationPresenter {
  _serviceBrand: IAgentHostPolicyContinuationPresenter['_serviceBrand']
  @Unsupported
  open: IAgentHostPolicyContinuationPresenter['open'] = unsupported
}

registerSingleton(
  IAgentHostPolicyContinuationPresenter,
  AgentHostPolicyContinuationPresenter,
  InstantiationType.Delayed
)

class AgentHostPolicyContinuationService implements IAgentHostPolicyContinuationService {
  _serviceBrand: IAgentHostPolicyContinuationService['_serviceBrand']
  @Unsupported
  continueInCopilot: IAgentHostPolicyContinuationService['continueInCopilot'] = unsupported
}

registerSingleton(
  IAgentHostPolicyContinuationService,
  AgentHostPolicyContinuationService,
  InstantiationType.Delayed
)

class AgentsWindowExtensionSuggestionsService implements IAgentsWindowExtensionSuggestionsService {
  _serviceBrand: IAgentsWindowExtensionSuggestionsService['_serviceBrand']
  showBadge: IAgentsWindowExtensionSuggestionsService['showBadge'] = constObservable(false)
  suggestedExtensions: IAgentsWindowExtensionSuggestionsService['suggestedExtensions'] =
    constObservable([])
  dismissBadge: IAgentsWindowExtensionSuggestionsService['dismissBadge'] = () => {}
}

registerSingleton(
  IAgentsWindowExtensionSuggestionsService,
  AgentsWindowExtensionSuggestionsService,
  InstantiationType.Delayed
)

class ArtifactIntegrationRegistry implements IArtifactIntegrationRegistry {
  _serviceBrand: IArtifactIntegrationRegistry['_serviceBrand']
  integrations: IArtifactIntegrationRegistry['integrations'] = constObservable([])
  register: IArtifactIntegrationRegistry['register'] = () => Disposable.None
  dispose: IArtifactIntegrationRegistry['dispose'] = () => {}
}

registerSingleton(
  IArtifactIntegrationRegistry,
  ArtifactIntegrationRegistry,
  InstantiationType.Delayed
)

class ChatOpenDiagnosticsService implements IChatOpenDiagnosticsService {
  _serviceBrand: IChatOpenDiagnosticsService['_serviceBrand']
  startOpen: IChatOpenDiagnosticsService['startOpen'] = () => ({
    mark: () => {},
    complete: () => {},
    fail: () => {},
    end: () => {},
    dispose: () => {}
  })
  mark: IChatOpenDiagnosticsService['mark'] = () => {}
  setModelWasLoaded: IChatOpenDiagnosticsService['setModelWasLoaded'] = () => {}
}

registerSingleton(
  IChatOpenDiagnosticsService,
  ChatOpenDiagnosticsService,
  InstantiationType.Delayed
)

class ChatSessionReviewPreferencesService implements IChatSessionReviewPreferencesService {
  _serviceBrand: IChatSessionReviewPreferencesService['_serviceBrand']
  private readonly _keepUndoEnabled = observableValue('keepUndoEnabled', true)
  keepUndoEnabled: IChatSessionReviewPreferencesService['keepUndoEnabled'] = this._keepUndoEnabled
  setKeepUndoEnabled: IChatSessionReviewPreferencesService['setKeepUndoEnabled'] = (enabled) =>
    this._keepUndoEnabled.set(enabled, undefined)
}

registerSingleton(
  IChatSessionReviewPreferencesService,
  ChatSessionReviewPreferencesService,
  InstantiationType.Delayed
)

class ChatThinkingTitleService implements IChatThinkingTitleService {
  _serviceBrand: IChatThinkingTitleService['_serviceBrand']
  getCachedTitle: IChatThinkingTitleService['getCachedTitle'] = () => undefined
  generateTitle: IChatThinkingTitleService['generateTitle'] = async () => undefined
}

registerSingleton(IChatThinkingTitleService, ChatThinkingTitleService, InstantiationType.Delayed)

class ChatUtilityModelService implements IChatUtilityModelService {
  _serviceBrand: IChatUtilityModelService['_serviceBrand']
  sendRequest: IChatUtilityModelService['sendRequest'] = async () => undefined
}

registerSingleton(IChatUtilityModelService, ChatUtilityModelService, InstantiationType.Delayed)

class CloudSandboxDraftPreparationService implements ICloudSandboxDraftPreparationService {
  _serviceBrand: ICloudSandboxDraftPreparationService['_serviceBrand']
  prepare: ICloudSandboxDraftPreparationService['prepare'] = () => {}
  updateRepository: ICloudSandboxDraftPreparationService['updateRepository'] = () => {}
  take: ICloudSandboxDraftPreparationService['take'] = async () => undefined
  getSubmittedDraft: ICloudSandboxDraftPreparationService['getSubmittedDraft'] = () => undefined
  markSubmitted: ICloudSandboxDraftPreparationService['markSubmitted'] = () => {}
  release: ICloudSandboxDraftPreparationService['release'] = async () => {}
  discard: ICloudSandboxDraftPreparationService['discard'] = async () => {}
  clear: ICloudSandboxDraftPreparationService['clear'] = async () => {}
  forget: ICloudSandboxDraftPreparationService['forget'] = async () => {}
}

registerSingleton(
  ICloudSandboxDraftPreparationService,
  CloudSandboxDraftPreparationService,
  InstantiationType.Delayed
)

class ComputerUseSetupService implements IComputerUseSetupService {
  _serviceBrand: IComputerUseSetupService['_serviceBrand']
  status: IComputerUseSetupService['status'] = constObservable(undefined)
  request: IComputerUseSetupService['request'] = () => false
  @Unsupported
  open: IComputerUseSetupService['open'] = unsupported
  registerHelperAppSupport: IComputerUseSetupService['registerHelperAppSupport'] = () =>
    Disposable.None
}

registerSingleton(IComputerUseSetupService, ComputerUseSetupService, InstantiationType.Delayed)

class CopilotExtensionsService implements ICopilotExtensionsService {
  _serviceBrand: ICopilotExtensionsService['_serviceBrand']
  @Unsupported
  listExtensions: ICopilotExtensionsService['listExtensions'] = unsupported
  @Unsupported
  setExtensionEnabled: ICopilotExtensionsService['setExtensionEnabled'] = unsupported
}

registerSingleton(ICopilotExtensionsService, CopilotExtensionsService, InstantiationType.Delayed)

class CopilotHomeService implements ICopilotHomeService {
  _serviceBrand: ICopilotHomeService['_serviceBrand']
  @Unsupported
  get home(): ICopilotHomeService['home'] {
    return unsupported()
  }

  @Unsupported
  get source(): ICopilotHomeService['source'] {
    return unsupported()
  }
}

registerSingleton(ICopilotHomeService, CopilotHomeService, InstantiationType.Delayed)

class GetStartedChecklistService implements IGetStartedChecklistService {
  _serviceBrand: IGetStartedChecklistService['_serviceBrand']
  mode: IGetStartedChecklistService['mode'] = constObservable(GetStartedChecklistMode.None)
  items: IGetStartedChecklistService['items'] = constObservable([])
  collapsed: IGetStartedChecklistService['collapsed'] = constObservable(false)
  visible: IGetStartedChecklistService['visible'] = constObservable(false)
  finished: IGetStartedChecklistService['finished'] = constObservable(false)
  canShow: IGetStartedChecklistService['canShow'] = constObservable(false)
  setSlotVisible: IGetStartedChecklistService['setSlotVisible'] = () => {}
  setCollapsed: IGetStartedChecklistService['setCollapsed'] = () => {}
  hide: IGetStartedChecklistService['hide'] = () => {}
  dismiss: IGetStartedChecklistService['dismiss'] = () => {}
  show: IGetStartedChecklistService['show'] = () => {}
  @Unsupported
  showMe: IGetStartedChecklistService['showMe'] = unsupported
}

registerSingleton(
  IGetStartedChecklistService,
  GetStartedChecklistService,
  InstantiationType.Delayed
)

class GitHubCredentialBroker implements IGitHubCredentialBroker {
  _serviceBrand: IGitHubCredentialBroker['_serviceBrand']
  onDidChange: IGitHubCredentialBroker['onDidChange'] = Event.None
  getToken: IGitHubCredentialBroker['getToken'] = () => undefined
  @Unsupported
  resolveClient: IGitHubCredentialBroker['resolveClient'] = unsupported
}

registerSingleton(IGitHubCredentialBroker, GitHubCredentialBroker, InstantiationType.Delayed)

class LocalModelService implements ILocalModelService {
  _serviceBrand: ILocalModelService['_serviceBrand']
  getStatus: ILocalModelService['getStatus'] = () => constObservable(undefined)
  registerInteractionHandler: ILocalModelService['registerInteractionHandler'] = () =>
    Disposable.None
  setUp: ILocalModelService['setUp'] = () => false
  makeActive: ILocalModelService['makeActive'] = () => false
  cancel: ILocalModelService['cancel'] = () => false
  pause: ILocalModelService['pause'] = () => false
  resume: ILocalModelService['resume'] = () => false
  retry: ILocalModelService['retry'] = () => false
  start: ILocalModelService['start'] = () => false
  stop: ILocalModelService['stop'] = () => false
  stopNow: ILocalModelService['stopNow'] = async () => false
  getPendingStops: ILocalModelService['getPendingStops'] = () => constObservable(new Set())
  update: ILocalModelService['update'] = () => false
  remove: ILocalModelService['remove'] = async () => false
  stopPrevious: ILocalModelService['stopPrevious'] = () => false
  refreshCatalog: ILocalModelService['refreshCatalog'] = () => false
  setContextSize: ILocalModelService['setContextSize'] = () => false
  setUseInAuto: ILocalModelService['setUseInAuto'] = async () => {}
  checkBeforeSend: ILocalModelService['checkBeforeSend'] = async () => ({ kind: 'allow' })
}

registerSingleton(ILocalModelService, LocalModelService, InstantiationType.Delayed)

class MissionControlAvailabilityService implements IMissionControlAvailabilityService {
  _serviceBrand: IMissionControlAvailabilityService['_serviceBrand']
  available: IMissionControlAvailabilityService['available'] = constObservable(false)
}

registerSingleton(
  IMissionControlAvailabilityService,
  MissionControlAvailabilityService,
  InstantiationType.Delayed
)

class PinnedCanvasService implements IPinnedCanvasService {
  _serviceBrand: IPinnedCanvasService['_serviceBrand']
  enabled: IPinnedCanvasService['enabled'] = constObservable(false)
  entries: IPinnedCanvasService['entries'] = constObservable([])
  selected: IPinnedCanvasService['selected'] = constObservable(undefined)
  getEntry: IPinnedCanvasService['getEntry'] = () => undefined
  isPinned: IPinnedCanvasService['isPinned'] = () => false
  isShown: IPinnedCanvasService['isShown'] = () => false
  getTrackedCanvas: IPinnedCanvasService['getTrackedCanvas'] = () => undefined
  pin: IPinnedCanvasService['pin'] = () => false
  unpin: IPinnedCanvasService['unpin'] = () => {}
  @Unsupported
  show: IPinnedCanvasService['show'] = unsupported
  reconnect: IPinnedCanvasService['reconnect'] = () => {}
  @Unsupported
  goToChat: IPinnedCanvasService['goToChat'] = unsupported
  closeCanvas: IPinnedCanvasService['closeCanvas'] = async () => {}
}

registerSingleton(IPinnedCanvasService, PinnedCanvasService, InstantiationType.Delayed)

class SessionActivityBarActivityService implements ISessionActivityBarActivityService {
  _serviceBrand: ISessionActivityBarActivityService['_serviceBrand']
  onDidChangeActivity: ISessionActivityBarActivityService['onDidChangeActivity'] = Event.None
  showActivity: ISessionActivityBarActivityService['showActivity'] = () => Disposable.None
  getActivity: ISessionActivityBarActivityService['getActivity'] = () => []
}

registerSingleton(
  ISessionActivityBarActivityService,
  SessionActivityBarActivityService,
  InstantiationType.Delayed
)

class WindowCanvasService implements IWindowCanvasService {
  navigationRequest: IWindowCanvasService['navigationRequest'] = constObservable(undefined)
  activeCanvasOpen: IWindowCanvasService['activeCanvasOpen'] = constObservable(undefined)
  cancelPendingOpen: IWindowCanvasService['cancelPendingOpen'] = () => {}
  deactivateCanvas: IWindowCanvasService['deactivateCanvas'] = () => {}
  _serviceBrand: IWindowCanvasService['_serviceBrand']
  canvases: IWindowCanvasService['canvases'] = constObservable([])
  activeCanvasId: IWindowCanvasService['activeCanvasId'] = constObservable(undefined)
  registerCanvas: IWindowCanvasService['registerCanvas'] = () => Disposable.None
  @Unsupported
  openCanvas: IWindowCanvasService['openCanvas'] = unsupported
  closeCanvas: IWindowCanvasService['closeCanvas'] = async () => {}
  @Unsupported
  getPresentation: IWindowCanvasService['getPresentation'] = unsupported
  openNewSession: IWindowCanvasService['openNewSession'] = () => undefined
  connectWorkingSets: IWindowCanvasService['connectWorkingSets'] = () => Disposable.None
}

registerSingleton(IWindowCanvasService, WindowCanvasService, InstantiationType.Delayed)

class WorktreeSuggestionService implements IWorktreeSuggestionService {
  hasCreatedWorktreeSession: IWorktreeSuggestionService['hasCreatedWorktreeSession'] = () => false
  _serviceBrand: IWorktreeSuggestionService['_serviceBrand']
  variant: IWorktreeSuggestionService['variant'] = constObservable(WorktreeSuggestionVariant.Off)
  isPreviewing: IWorktreeSuggestionService['isPreviewing'] = constObservable(false)
  getSuggestion: IWorktreeSuggestionService['getSuggestion'] = () => undefined
  reportWouldShow: IWorktreeSuggestionService['reportWouldShow'] = () => {}
  markShown: IWorktreeSuggestionService['markShown'] = () => {}
  markOpened: IWorktreeSuggestionService['markOpened'] = () => {}
  markAccepted: IWorktreeSuggestionService['markAccepted'] = () => {}
  decline: IWorktreeSuggestionService['decline'] = () => {}
  hasDeclined: IWorktreeSuggestionService['hasDeclined'] = () => false
  @Unsupported
  useWorktree: IWorktreeSuggestionService['useWorktree'] = unsupported
  getUncommittedChanges: IWorktreeSuggestionService['getUncommittedChanges'] = () => undefined
  @Unsupported
  reviewChanges: IWorktreeSuggestionService['reviewChanges'] = unsupported
  getUncommittedChangesListItems: IWorktreeSuggestionService['getUncommittedChangesListItems'] =
    () => []
  isHintClosed: IWorktreeSuggestionService['isHintClosed'] = () => false
  closeHint: IWorktreeSuggestionService['closeHint'] = () => {}
  canShowSpotlight: IWorktreeSuggestionService['canShowSpotlight'] = () => false
  showSendSpotlight: IWorktreeSuggestionService['showSendSpotlight'] = async () => undefined
  setPreview: IWorktreeSuggestionService['setPreview'] = () => {}
  reset: IWorktreeSuggestionService['reset'] = () => {}
}

registerSingleton(IWorktreeSuggestionService, WorktreeSuggestionService, InstantiationType.Delayed)

class AgentHostWorktreeChatResolverService implements IAgentHostWorktreeChatResolverService {
  _serviceBrand: undefined
  registerResolver: IAgentHostWorktreeChatResolverService['registerResolver'] = () =>
    Disposable.None
  onDidChange: IAgentHostWorktreeChatResolverService['onDidChange'] = Event.None
  resolve: IAgentHostWorktreeChatResolverService['resolve'] = () => undefined
}

registerSingleton(
  IAgentHostWorktreeChatResolverService,
  AgentHostWorktreeChatResolverService,
  InstantiationType.Delayed
)

class AgentHostWorktreeLocations implements IAgentHostWorktreeLocations {
  _serviceBrand: undefined
  getFolderForms: IAgentHostWorktreeLocations['getFolderForms'] = () => []
  id: IAgentHostWorktreeLocations['id'] = 'agentHostWorktree'

  provideLocations: IAgentHostWorktreeLocations['provideLocations'] = async () => []
  resolveLocation: IAgentHostWorktreeLocations['resolveLocation'] = async () => undefined
}

registerSingleton(
  IAgentHostWorktreeLocations,
  AgentHostWorktreeLocations,
  InstantiationType.Delayed
)

class AgentHostWorktreeLocationsCache implements IAgentHostWorktreeLocationsCache {
  _serviceBrand: undefined
  onWillRefresh: IAgentHostWorktreeLocationsCache['onWillRefresh'] = Event.None
  onDidChange: IAgentHostWorktreeLocationsCache['onDidChange'] = Event.None
  isActive: IAgentHostWorktreeLocationsCache['isActive'] = () => false
  getLocations: IAgentHostWorktreeLocationsCache['getLocations'] = () => []
  refresh: IAgentHostWorktreeLocationsCache['refresh'] = () => {}
}

registerSingleton(
  IAgentHostWorktreeLocationsCache,
  AgentHostWorktreeLocationsCache,
  InstantiationType.Delayed
)

class AgentHostWorktreeSendChoiceService implements IAgentHostWorktreeSendChoiceService {
  _serviceBrand: undefined
  pendingSendChoice: IAgentHostWorktreeSendChoiceService['pendingSendChoice'] =
    constObservable(undefined)
  onDidShowSendChoice: IAgentHostWorktreeSendChoiceService['onDidShowSendChoice'] = Event.None
  @Unsupported
  requestSendChoice: IAgentHostWorktreeSendChoiceService['requestSendChoice'] = unsupported
  cancelSendChoice: IAgentHostWorktreeSendChoiceService['cancelSendChoice'] = () => {}
  isRecentChatInFolder: IAgentHostWorktreeSendChoiceService['isRecentChatInFolder'] = () => false
  preselectsNewWorktree: IAgentHostWorktreeSendChoiceService['preselectsNewWorktree'] = () => false
  preselectNewWorktree: IAgentHostWorktreeSendChoiceService['preselectNewWorktree'] = async () => {}
  whenPreselected: IAgentHostWorktreeSendChoiceService['whenPreselected'] = async () => {}
  rememberSelection: IAgentHostWorktreeSendChoiceService['rememberSelection'] = () => {}
}

registerSingleton(
  IAgentHostWorktreeSendChoiceService,
  AgentHostWorktreeSendChoiceService,
  InstantiationType.Delayed
)

class AgentsChatPartFrame implements IAgentsChatPartFrame {
  _serviceBrand: undefined
  @Unsupported
  get part(): IAgentsChatPartFrame['part'] {
    return unsupported()
  }

  content: IAgentsChatPartFrame['content'] = constObservable(undefined)
  contentCreated: IAgentsChatPartFrame['contentCreated'] = constObservable(false)
  didCreateContent: IAgentsChatPartFrame['didCreateContent'] = () => {}
}

registerSingleton(IAgentsChatPartFrame, AgentsChatPartFrame, InstantiationType.Delayed)

class AgentsChatPartService implements IAgentsChatPartService {
  _serviceBrand: undefined
  @Unsupported
  get mainWindowHost(): IAgentsChatPartService['mainWindowHost'] {
    return unsupported()
  }

  activeChat: IAgentsChatPartService['activeChat'] = constObservable(undefined)
  openChat: IAgentsChatPartService['openChat'] = async () => {}
  openComposer: IAgentsChatPartService['openComposer'] = async () => {}
  closeChat: IAgentsChatPartService['closeChat'] = async () => {}
  parkComposerInput: IAgentsChatPartService['parkComposerInput'] = () => false
  closeAllChats: IAgentsChatPartService['closeAllChats'] = async () => {}
  isShowing: IAgentsChatPartService['isShowing'] = () => false
  hasComposer: IAgentsChatPartService['hasComposer'] = () => false
  closeIdleComposers: IAgentsChatPartService['closeIdleComposers'] = async () => {}
  focus: IAgentsChatPartService['focus'] = () => {}
  show: IAgentsChatPartService['show'] = async () => {}
  getComposerWidget: IAgentsChatPartService['getComposerWidget'] = async () => undefined
  restore: IAgentsChatPartService['restore'] = async () => {}
  shownSession: IAgentsChatPartService['shownSession'] = constObservable(undefined)
  @Unsupported
  getComposerFolderOptions: IAgentsChatPartService['getComposerFolderOptions'] = unsupported
  setComposerFolderOptions: IAgentsChatPartService['setComposerFolderOptions'] = () =>
    Disposable.None
  retargetComposerFolders: IAgentsChatPartService['retargetComposerFolders'] = () => {}
}

registerSingleton(IAgentsChatPartService, AgentsChatPartService, InstantiationType.Delayed)

class AgentsViewProvidersService implements IAgentsViewProvidersService {
  _serviceBrand: undefined
  acquire: IAgentsViewProvidersService['acquire'] = () => Disposable.None
  registerReleaseParticipant: IAgentsViewProvidersService['registerReleaseParticipant'] = () =>
    Disposable.None
}

registerSingleton(
  IAgentsViewProvidersService,
  AgentsViewProvidersService,
  InstantiationType.Delayed
)

class ChangesEditorScope implements IChangesEditorScope {
  _serviceBrand: undefined
  scope: IChangesEditorScope['scope'] = undefined
}

registerSingleton(IChangesEditorScope, ChangesEditorScope, InstantiationType.Delayed)

class ChatEditPresentationService implements IChatEditPresentationService {
  _serviceBrand: undefined
  @Unsupported
  renderTextEdit: IChatEditPresentationService['renderTextEdit'] = unsupported
  openExternalEdit: IChatEditPresentationService['openExternalEdit'] = async () => {}
}

registerSingleton(
  IChatEditPresentationService,
  ChatEditPresentationService,
  InstantiationType.Delayed
)

class ChatHostOpenerService implements IChatHostOpenerService {
  _serviceBrand: undefined
  register: IChatHostOpenerService['register'] = () => Disposable.None
  getOpenerOf: IChatHostOpenerService['getOpenerOf'] = () => undefined
  getOpenerFor: IChatHostOpenerService['getOpenerFor'] = () => undefined
}

registerSingleton(IChatHostOpenerService, ChatHostOpenerService, InstantiationType.Delayed)

class ChatUserImageAttachmentService implements IChatUserImageAttachmentService {
  _serviceBrand: undefined
  onDidAttachImages: IChatUserImageAttachmentService['onDidAttachImages'] = Event.None
  didAttachImages: IChatUserImageAttachmentService['didAttachImages'] = () => {}
}

registerSingleton(
  IChatUserImageAttachmentService,
  ChatUserImageAttachmentService,
  InstantiationType.Delayed
)

class ChatViewHostService implements IChatViewHostService {
  _serviceBrand: undefined
  revealIfShowing: IChatViewHostService['revealIfShowing'] = async () => undefined
  newChat: IChatViewHostService['newChat'] = async () => false
  replaced: IChatViewHostService['replaced'] = constObservable(false)
  requests: IChatViewHostService['requests'] = constObservable(0)
  chatViewHosts: IChatViewHostService['chatViewHosts'] = constObservable(false)
  shownSession: IChatViewHostService['shownSession'] = constObservable(undefined)
  sessionsList: IChatViewHostService['sessionsList'] = constObservable(undefined)
  sessionsListExpected: IChatViewHostService['sessionsListExpected'] = constObservable(false)
  sessionsOnly: IChatViewHostService['sessionsOnly'] = constObservable(false)
  chatsOpenElsewhere: IChatViewHostService['chatsOpenElsewhere'] = constObservable(false)
  register: IChatViewHostService['register'] = () => Disposable.None
  reveal: IChatViewHostService['reveal'] = async () => undefined
  openSession: IChatViewHostService['openSession'] = async () => undefined
  toggle: IChatViewHostService['toggle'] = async () => false
  @Unsupported
  startSession: IChatViewHostService['startSession'] = unsupported
}

registerSingleton(IChatViewHostService, ChatViewHostService, InstantiationType.Delayed)

class ChatViewSessionsListService implements IChatViewSessionsListService {
  _serviceBrand: undefined
  enabled: IChatViewSessionsListService['enabled'] = constObservable(false)
  surfacesAllLocalAgentHostAgents: IChatViewSessionsListService['surfacesAllLocalAgentHostAgents'] =
    constObservable(false)
}

registerSingleton(
  IChatViewSessionsListService,
  ChatViewSessionsListService,
  InstantiationType.Delayed
)

class ChatWindowService implements IChatWindowService {
  _serviceBrand: undefined
  windows: IChatWindowService['windows'] = constObservable([])
  hasProvider: IChatWindowService['hasProvider'] = constObservable(false)
  registerProvider: IChatWindowService['registerProvider'] = () => Disposable.None
  open: IChatWindowService['open'] = async () => undefined
  getWindow: IChatWindowService['getWindow'] = () => undefined
  activeWindow: IChatWindowService['activeWindow'] = undefined
  moveToMainWindow: IChatWindowService['moveToMainWindow'] = async () => {}
  openNewChat: IChatWindowService['openNewChat'] = async () => {}
}

registerSingleton(IChatWindowService, ChatWindowService, InstantiationType.Delayed)

class ChatWindowTerminalsService implements IChatWindowTerminalsService {
  _serviceBrand: undefined
  toggle: IChatWindowTerminalsService['toggle'] = async () => {}
  show: IChatWindowTerminalsService['show'] = async () => false
  hide: IChatWindowTerminalsService['hide'] = () => {}
  addTerminal: IChatWindowTerminalsService['addTerminal'] = async () => {}
  showTerminal: IChatWindowTerminalsService['showTerminal'] = async () => false
  showSessionTerminal: IChatWindowTerminalsService['showSessionTerminal'] = async () => false
  holdsSessionTerminal: IChatWindowTerminalsService['holdsSessionTerminal'] = () => false
}

registerSingleton(
  IChatWindowTerminalsService,
  ChatWindowTerminalsService,
  InstantiationType.Delayed
)

class CustomizationInstallationConfigurationService implements ICustomizationInstallationConfigurationService {
  _serviceBrand: undefined
  registerPresenter: ICustomizationInstallationConfigurationService['registerPresenter'] = () =>
    Disposable.None
  collect: ICustomizationInstallationConfigurationService['collect'] = async () => undefined
}

registerSingleton(
  ICustomizationInstallationConfigurationService,
  CustomizationInstallationConfigurationService,
  InstantiationType.Delayed
)

class EditorWindowChatPartService implements IEditorWindowChatPartService {
  _serviceBrand: undefined
  enabled: IEditorWindowChatPartService['enabled'] = constObservable(false)
  enable: IEditorWindowChatPartService['enable'] = () => Disposable.None
  closeChat: IEditorWindowChatPartService['closeChat'] = async () => {}
  parkComposerInput: IEditorWindowChatPartService['parkComposerInput'] = () => false
}

registerSingleton(
  IEditorWindowChatPartService,
  EditorWindowChatPartService,
  InstantiationType.Delayed
)

class EditorWindowComposerFoldersService implements IEditorWindowComposerFoldersService {
  _serviceBrand: undefined
  @Unsupported
  getComposerFolderOptions: IEditorWindowComposerFoldersService['getComposerFolderOptions'] =
    unsupported
  toAllowedFolder: IEditorWindowComposerFoldersService['toAllowedFolder'] = () => undefined
  setComposerFolderOptions: IEditorWindowComposerFoldersService['setComposerFolderOptions'] = () =>
    Disposable.None
  registerComposer: IEditorWindowComposerFoldersService['registerComposer'] = () => Disposable.None
  retargetComposerFolders: IEditorWindowComposerFoldersService['retargetComposerFolders'] = () => {}
}

registerSingleton(
  IEditorWindowComposerFoldersService,
  EditorWindowComposerFoldersService,
  InstantiationType.Delayed
)

class EditorWindowSessionsPresenterService implements IEditorWindowSessionsPresenterService {
  _serviceBrand: undefined
  @Unsupported
  get presenter(): IEditorWindowSessionsPresenterService['presenter'] {
    return unsupported()
  }

  registerPresenter: IEditorWindowSessionsPresenterService['registerPresenter'] = () =>
    Disposable.None
  registerComposerHolder: IEditorWindowSessionsPresenterService['registerComposerHolder'] = () =>
    Disposable.None
  hasComposer: IEditorWindowSessionsPresenterService['hasComposer'] = () => false
  closeIdleComposers: IEditorWindowSessionsPresenterService['closeIdleComposers'] = async () => {}
}

registerSingleton(
  IEditorWindowSessionsPresenterService,
  EditorWindowSessionsPresenterService,
  InstantiationType.Delayed
)

class EditorWindowSessionsRuntime implements IEditorWindowSessionsRuntime {
  _serviceBrand: undefined
  enabled: IEditorWindowSessionsRuntime['enabled'] = constObservable(false)
  enable: IEditorWindowSessionsRuntime['enable'] = () => Disposable.None
}

registerSingleton(
  IEditorWindowSessionsRuntime,
  EditorWindowSessionsRuntime,
  InstantiationType.Delayed
)

class EditorWindowShownChatService implements IEditorWindowShownChatService {
  _serviceBrand: undefined
  shown: IEditorWindowShownChatService['shown'] = constObservable(undefined)
  bind: IEditorWindowShownChatService['bind'] = () => Disposable.None
}

registerSingleton(
  IEditorWindowShownChatService,
  EditorWindowShownChatService,
  InstantiationType.Delayed
)

class ExtensionRemoteAgentHostsService implements IExtensionRemoteAgentHostsService {
  _serviceBrand: undefined
  hosts: IExtensionRemoteAgentHostsService['hosts'] = constObservable([])
  disconnectedAddresses: IExtensionRemoteAgentHostsService['disconnectedAddresses'] =
    constObservable(new Set())
  connectableEntries: IExtensionRemoteAgentHostsService['connectableEntries'] = constObservable([])
  registerHost: IExtensionRemoteAgentHostsService['registerHost'] = () => Disposable.None
  setDisconnected: IExtensionRemoteAgentHostsService['setDisconnected'] = () => {}
}

registerSingleton(
  IExtensionRemoteAgentHostsService,
  ExtensionRemoteAgentHostsService,
  InstantiationType.Delayed
)

class FocusedSessionHostService implements IFocusedSessionHostService {
  _serviceBrand: undefined
  @Unsupported
  get focusedHost(): IFocusedSessionHostService['focusedHost'] {
    return unsupported()
  }

  @Unsupported
  getFocusedHost: IFocusedSessionHostService['getFocusedHost'] = unsupported
}

registerSingleton(IFocusedSessionHostService, FocusedSessionHostService, InstantiationType.Delayed)

class LocalChatAvailabilityService implements ILocalChatAvailabilityService {
  _serviceBrand: undefined
  hidden: ILocalChatAvailabilityService['hidden'] = constObservable(false)
  hide: ILocalChatAvailabilityService['hide'] = () => Disposable.None
}

registerSingleton(
  ILocalChatAvailabilityService,
  LocalChatAvailabilityService,
  InstantiationType.Delayed
)

class NewSessionWorktreeSendChoiceService implements INewSessionWorktreeSendChoiceService {
  _serviceBrand: undefined
  provider: INewSessionWorktreeSendChoiceService['provider'] = constObservable(undefined)
  registerProvider: INewSessionWorktreeSendChoiceService['registerProvider'] = () => Disposable.None
}

registerSingleton(
  INewSessionWorktreeSendChoiceService,
  NewSessionWorktreeSendChoiceService,
  InstantiationType.Delayed
)

class RemoteGitHubEnvironmentSharingService implements IRemoteGitHubEnvironmentSharingService {
  _serviceBrand: undefined
  shareable: IRemoteGitHubEnvironmentSharingService['shareable'] = constObservable(new Set())
  shares: IRemoteGitHubEnvironmentSharingService['shares'] = constObservable(new Map())
  environmentIds: IRemoteGitHubEnvironmentSharingService['environmentIds'] = constObservable(
    new Set()
  )
  setShared: IRemoteGitHubEnvironmentSharingService['setShared'] = async () => {}
  confirmDisconnect: IRemoteGitHubEnvironmentSharingService['confirmDisconnect'] = async () => false
  registerKeepSharingHandler: IRemoteGitHubEnvironmentSharingService['registerKeepSharingHandler'] =
    () => Disposable.None
}

registerSingleton(
  IRemoteGitHubEnvironmentSharingService,
  RemoteGitHubEnvironmentSharingService,
  InstantiationType.Delayed
)

class ScheduledChatsService implements IScheduledChatsService {
  _serviceBrand: undefined
  enabled: IScheduledChatsService['enabled'] = constObservable(false)
  items: IScheduledChatsService['items'] = constObservable([])
  claimedDraftIds: IScheduledChatsService['claimedDraftIds'] = constObservable(new Set())
  canSchedule: IScheduledChatsService['canSchedule'] = () => false
  availableProviders: IScheduledChatsService['availableProviders'] = constObservable([])
  schedule: IScheduledChatsService['schedule'] = async () => false
  hasRequest: IScheduledChatsService['hasRequest'] = () => false
  @Unsupported
  scheduleRequest: IScheduledChatsService['scheduleRequest'] = unsupported
  getPendingRequests: IScheduledChatsService['getPendingRequests'] = () => []
  @Unsupported
  updateRequest: IScheduledChatsService['updateRequest'] = unsupported
  hasPendingHandoff: IScheduledChatsService['hasPendingHandoff'] = () => false
  releaseSource: IScheduledChatsService['releaseSource'] = () => {}
  assertUnscheduled: IScheduledChatsService['assertUnscheduled'] = () => {}
  registerChatInput: IScheduledChatsService['registerChatInput'] = () => Disposable.None
  scheduleChatInput: IScheduledChatsService['scheduleChatInput'] = async () => {}
  assertChatInputUnscheduled: IScheduledChatsService['assertChatInputUnscheduled'] = () => {}
}

registerSingleton(IScheduledChatsService, ScheduledChatsService, InstantiationType.Delayed)

class ScreenshotToolService implements IScreenshotToolService {
  _serviceBrand: undefined
  onDidChangeActive: IScreenshotToolService['onDidChangeActive'] = Event.None
  isSupported: IScreenshotToolService['isSupported'] = false
  @Unsupported
  capture: IScreenshotToolService['capture'] = unsupported
  captureWindow: IScreenshotToolService['captureWindow'] = async () => undefined
  edit: IScreenshotToolService['edit'] = async () => undefined
  @Unsupported
  markUp: IScreenshotToolService['markUp'] = unsupported
  registerEditableAttachment: IScreenshotToolService['registerEditableAttachment'] = () => {}
  getEditableAttachment: IScreenshotToolService['getEditableAttachment'] = () => undefined
  focus: IScreenshotToolService['focus'] = () => {}
  logCapture: IScreenshotToolService['logCapture'] = () => {}
}

registerSingleton(IScreenshotToolService, ScreenshotToolService, InstantiationType.Delayed)

class SessionAttentionService implements ISessionAttentionService {
  _serviceBrand: undefined
  sessionAttention: ISessionAttentionService['sessionAttention'] = constObservable(new Map())
  getSessionAttentionAfterUnarchive: ISessionAttentionService['getSessionAttentionAfterUnarchive'] =
    () => new Map()
  acquireSessionAttention: ISessionAttentionService['acquireSessionAttention'] = () =>
    Disposable.None
}

registerSingleton(ISessionAttentionService, SessionAttentionService, InstantiationType.Delayed)

class SessionDraftsService implements ISessionDraftsService {
  _serviceBrand: undefined
  enabled: ISessionDraftsService['enabled'] = constObservable(false)
  sections: ISessionDraftsService['sections'] = constObservable([])
  onDidOpenDraft: ISessionDraftsService['onDidOpenDraft'] = Event.None
  @Unsupported
  createComposer: ISessionDraftsService['createComposer'] = unsupported
  registerComposer: ISessionDraftsService['registerComposer'] = () => Disposable.None
  stowAndClear: ISessionDraftsService['stowAndClear'] = () => undefined
  open: ISessionDraftsService['open'] = async () => {}
  @Unsupported
  save: ISessionDraftsService['save'] = unsupported
  restoreRecovery: ISessionDraftsService['restoreRecovery'] = async () => {}
  preview: ISessionDraftsService['preview'] = async () => {}
  getDraftRevision: ISessionDraftsService['getDraftRevision'] = () => undefined
  finishScheduledComposer: ISessionDraftsService['finishScheduledComposer'] = () => {}
  stow: ISessionDraftsService['stow'] = () => undefined
}

registerSingleton(ISessionDraftsService, SessionDraftsService, InstantiationType.Delayed)

class SessionHost implements ISessionHost {
  _serviceBrand: undefined
  @Unsupported
  get id(): ISessionHost['id'] {
    return unsupported()
  }

  @Unsupported
  get kind(): ISessionHost['kind'] {
    return unsupported()
  }

  parent: ISessionHost['parent'] = undefined
  windowId: ISessionHost['windowId'] = constObservable(undefined)
  @Unsupported
  get content(): ISessionHost['content'] {
    return unsupported()
  }

  chatResource: ISessionHost['chatResource'] = constObservable(undefined)
  chat: ISessionHost['chat'] = constObservable(undefined)
  session: ISessionHost['session'] = constObservable(undefined)
  @Unsupported
  get contextKeyService(): ISessionHost['contextKeyService'] {
    return unsupported()
  }

  @Unsupported
  get commandContext(): ISessionHost['commandContext'] {
    return unsupported()
  }
}

registerSingleton(ISessionHost, SessionHost, InstantiationType.Delayed)

class SessionHostService implements ISessionHostService {
  _serviceBrand: undefined
  hosts: ISessionHostService['hosts'] = constObservable([])
  getHost: ISessionHostService['getHost'] = () => undefined
  getHostOfWindow: ISessionHostService['getHostOfWindow'] = () => undefined
  getHostOfGroup: ISessionHostService['getHostOfGroup'] = () => undefined
  getHostOfChat: ISessionHostService['getHostOfChat'] = () => undefined
  getHostsOfSession: ISessionHostService['getHostsOfSession'] = () => []
  isShown: ISessionHostService['isShown'] = () => false
  registerHost: ISessionHostService['registerHost'] = () => Disposable.None
}

registerSingleton(ISessionHostService, SessionHostService, InstantiationType.Delayed)

class SessionRepositoryPicker implements ISessionRepositoryPicker {
  _serviceBrand: undefined
  pickRepository: ISessionRepositoryPicker['pickRepository'] = async () => undefined
}

registerSingleton(ISessionRepositoryPicker, SessionRepositoryPicker, InstantiationType.Delayed)

class SessionsHostLayoutService implements ISessionsHostLayoutService {
  _serviceBrand: undefined
  @Unsupported
  get agentWorkbenchLayout(): ISessionsHostLayoutService['agentWorkbenchLayout'] {
    return unsupported()
  }

  revealEditorPartExplicitly: ISessionsHostLayoutService['revealEditorPartExplicitly'] = () => {}
  suppressEditorPartAutoVisibility: ISessionsHostLayoutService['suppressEditorPartAutoVisibility'] =
    () => Disposable.None
  isEditorPartAutoVisibilitySuppressed: ISessionsHostLayoutService['isEditorPartAutoVisibilitySuppressed'] =
    () => false
}

registerSingleton(ISessionsHostLayoutService, SessionsHostLayoutService, InstantiationType.Delayed)

class SessionsListPresentation implements ISessionsListPresentation {
  _serviceBrand: undefined
  sectionRowHeight: ISessionsListPresentation['sectionRowHeight'] = undefined
  editName: ISessionsListPresentation['editName'] = () => false
  renderHeader: ISessionsListPresentation['renderHeader'] = () => Disposable.None
  decorateList: ISessionsListPresentation['decorateList'] = () => Disposable.None
}

registerSingleton(ISessionsListPresentation, SessionsListPresentation, InstantiationType.Delayed)

class SessionsNavigationService implements ISessionsNavigationService {
  _serviceBrand: undefined
  @Unsupported
  get mainWindowHost(): ISessionsNavigationService['mainWindowHost'] {
    return unsupported()
  }

  slotPanes: ISessionsNavigationService['slotPanes'] = constObservable([])
  openSession: ISessionsNavigationService['openSession'] = async () => {}
  openSessionToSide: ISessionsNavigationService['openSessionToSide'] = async () => {}
  openChat: ISessionsNavigationService['openChat'] = async () => {}
  openChatToSide: ISessionsNavigationService['openChatToSide'] = async () => {}
  canOpenSession: ISessionsNavigationService['canOpenSession'] = async () => false
  focusActiveSession: ISessionsNavigationService['focusActiveSession'] = () => {}
  closeArchivedChat: ISessionsNavigationService['closeArchivedChat'] = async () => {}
}

registerSingleton(ISessionsNavigationService, SessionsNavigationService, InstantiationType.Delayed)

class SessionsViewLocator implements ISessionsViewLocator {
  _serviceBrand: undefined
  register: ISessionsViewLocator['register'] = () => Disposable.None
  getEmbeddedView: ISessionsViewLocator['getEmbeddedView'] = () => undefined
}

registerSingleton(ISessionsViewLocator, SessionsViewLocator, InstantiationType.Delayed)

class SideChatPlacementService implements ISideChatPlacementService {
  _serviceBrand: undefined
  inSidePane: ISideChatPlacementService['inSidePane'] = constObservable(false)
}

registerSingleton(ISideChatPlacementService, SideChatPlacementService, InstantiationType.Delayed)

class SizeService implements ISizeService {
  _serviceBrand: undefined
  onDidChangeSizes: ISizeService['onDidChangeSizes'] = Event.None
  getSize: ISizeService['getSize'] = () => undefined
}

registerSingleton(ISizeService, SizeService, InstantiationType.Delayed)

class UnattendedRestartService implements IUnattendedRestartService {
  _serviceBrand: undefined
  registerParticipant: IUnattendedRestartService['registerParticipant'] = () => Disposable.None
  canRestartUnattended: IUnattendedRestartService['canRestartUnattended'] = async () => ({
    blockers: []
  })
}

registerSingleton(IUnattendedRestartService, UnattendedRestartService, InstantiationType.Delayed)

class UntitledDocumentTelemetryService implements IUntitledDocumentTelemetryService {
  _serviceBrand: undefined
  getUntitledDocumentId: IUntitledDocumentTelemetryService['getUntitledDocumentId'] = () =>
    undefined
}

registerSingleton(
  IUntitledDocumentTelemetryService,
  UntitledDocumentTelemetryService,
  InstantiationType.Delayed
)

class WorkspaceFolderLocationService implements IWorkspaceFolderLocationService {
  _serviceBrand: undefined
  getLocation: IWorkspaceFolderLocationService['getLocation'] = () => undefined
  isAtAlternateLocation: IWorkspaceFolderLocationService['isAtAlternateLocation'] = () => false
  canSetLocation: IWorkspaceFolderLocationService['canSetLocation'] = () => false
  onDidChangeCanSetLocation: IWorkspaceFolderLocationService['onDidChangeCanSetLocation'] =
    Event.None
  onDidChangeLocation: IWorkspaceFolderLocationService['onDidChangeLocation'] = Event.None
  onDidChangeProviders: IWorkspaceFolderLocationService['onDidChangeProviders'] = Event.None
  onDidChangeLocations: IWorkspaceFolderLocationService['onDidChangeLocations'] = Event.None
  setLocation: IWorkspaceFolderLocationService['setLocation'] = () => {}
  registerProvider: IWorkspaceFolderLocationService['registerProvider'] = () => Disposable.None
  getLocations: IWorkspaceFolderLocationService['getLocations'] = async () => []
  getLocationGroups: IWorkspaceFolderLocationService['getLocationGroups'] = async () => []
  getFolderLocations: IWorkspaceFolderLocationService['getFolderLocations'] = async () => []
  resolveLocation: IWorkspaceFolderLocationService['resolveLocation'] = async () => undefined
}

registerSingleton(
  IWorkspaceFolderLocationService,
  WorkspaceFolderLocationService,
  InstantiationType.Delayed
)

class WorktreeSendChoiceTargetService implements IWorktreeSendChoiceTargetService {
  _serviceBrand: undefined
  @Unsupported
  registerControl: IWorktreeSendChoiceTargetService['registerControl'] = unsupported
}

registerSingleton(
  IWorktreeSendChoiceTargetService,
  WorktreeSendChoiceTargetService,
  InstantiationType.Delayed
)

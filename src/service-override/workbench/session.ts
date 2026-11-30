import { setFullscreen } from 'vs/base/browser/browser'
import { detectFullscreen, getClientArea } from 'vs/base/browser/dom'
import { mainWindow } from 'vs/base/browser/window'
import { setUnexpectedErrorHandler } from 'vs/base/common/errors'
import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { RemoteAgentHostLocationPreferenceService } from 'vs/platform/agentHost/browser/remoteAgentHostLocationPreferenceService'
import { IAgentHostByokLmHandler } from 'vs/platform/agentHost/common/agentHostByokLm.service.js'
import { IRemoteAgentHostLocationPreferenceService } from 'vs/platform/agentHost/common/remoteAgentHostLocationPreference.service.js'
import { ITunnelAgentHostService } from 'vs/platform/agentHost/common/tunnelAgentHost.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { IInstantiationService } from 'vs/platform/instantiation/common/instantiation'
import { ServiceCollection } from 'vs/platform/instantiation/common/serviceCollection'
import { ILogService } from 'vs/platform/log/common/log.service'
import { createUnexpectedErrorHandler } from 'vs/platform/log/common/log'
import { IChatDashboardService } from 'vs/sessions/browser/chatDashboardService.service.js'
import { CustomViewGridParts } from 'vs/sessions/browser/parts/customViewGridParts'
import { MobileVisualViewport } from 'vs/sessions/browser/parts/mobile/mobileVisualViewport'
import { IMobileVisualViewport } from 'vs/sessions/browser/parts/mobile/mobileVisualViewport.service'
import { SessionsParts } from 'vs/sessions/browser/parts/sessionsParts'
import { SessionsSetUpService } from 'vs/sessions/browser/sessionsSetUpService'
import { ISessionsSetUpService } from 'vs/sessions/browser/sessionsSetUpService.service'
import type { IWorkbenchOptions, Workbench } from 'vs/sessions/browser/workbench'
import { AgentWorkbenchLayout } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService'
import { DesktopWorkbench } from 'vs/sessions/browser/desktopWorkbench'
import { MobileWorkbench } from 'vs/sessions/browser/mobileWorkbench'
import { getSessionsWorkbenchLayout } from 'vs/sessions/browser/workbenchFactory'
import { IDevContainerAgentHostService } from 'vs/workbench/contrib/sessions/common/devContainerAgentHostService.service'
import { ChatDashboardServiceImpl } from 'vs/sessions/contrib/accountMenu/browser/account.contribution'
import { IAgentFeedbackService } from 'vs/workbench/contrib/sessions/browser/agentFeedback.service.js'
import { NullAgentFeedbackService } from 'vs/sessions/contrib/agentFeedback/browser/nullAgentFeedbackService.contribution.js'
import { AquariumService } from 'vs/sessions/contrib/aquarium/browser/aquariumOverlay.js'
import { IAquariumService } from 'vs/workbench/contrib/sessions/browser/aquarium.service.js'
import { AutomationDialogService } from 'vs/sessions/contrib/automations/browser/automationDialogService'
import { AutomationRunner } from 'vs/sessions/contrib/automations/browser/automationRunner'
import { ProviderAutomationService } from 'vs/sessions/contrib/automations/browser/providerAutomationService'
import { SessionChangesService } from 'vs/workbench/contrib/sessionChanges/browser/sessionChangesService.js'
import { ISessionChangesService } from 'vs/workbench/services/sessions/common/sessionChangesService.service.js'
import { DefaultChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chat/defaultChatViewFactory'
import { SessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService'
import { ISessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService.service.js'
import { SessionsCustomizationHarnessService } from 'vs/sessions/contrib/chat/browser/customizationHarnessService'
import { NewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice'
import { INewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice.service.js'
import { NewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService'
import { INewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService.service.js'
import { SessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge'
import { ISessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge.service.js'
import { SessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug'
import { ISessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug.service.js'
import { SessionTaskRunnerRegistry } from 'vs/sessions/contrib/chat/browser/sessionTaskRunner.js'
import { ISessionTaskRunnerRegistry } from 'vs/sessions/contrib/chat/browser/sessionTaskRunner.service.js'
import { SessionsTasksService } from 'vs/sessions/contrib/chat/browser/sessionsTasksService.js'
import { ISessionsTasksService } from 'vs/sessions/contrib/chat/browser/sessionsTasksService.service.js'
import { CodeReviewService } from 'vs/sessions/contrib/codeReview/browser/codeReviewService'
import { ICodeReviewService } from 'vs/workbench/contrib/sessions/browser/codeReviewService.service.js'
import { DiffEditorOptionsService } from 'vs/workbench/services/editor/browser/diffEditorOptionsService'
import { IDiffEditorOptionsService } from 'vs/workbench/services/editor/common/diffEditorOptionsService.service'
import { GitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService'
import { IGitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService.service'
import { PullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache'
import { IPullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache.service'
import { SessionEditorWorkingSetService } from 'vs/sessions/contrib/layout/common/sessionEditorWorkingSet'
import { ISessionEditorWorkingSetService } from 'vs/sessions/contrib/layout/common/sessionEditorWorkingSet.service'
import { IConnectionDiagnosticsService } from 'vs/workbench/contrib/sessions/providers/remoteAgentHost/browser/connectionDiagnostics.service'
import { ConnectionDiagnosticsService } from 'vs/workbench/contrib/sessions/providers/remoteAgentHost/browser/connectionDiagnosticsService'
import { DevContainerAgentHostService } from 'vs/workbench/contrib/sessions/providers/remoteAgentHost/browser/devContainerAgentHostService'
import { BrowserTunnelAgentHostServiceSelector } from 'vs/sessions/contrib/providers/remoteAgentHost/browser/webTunnelAgentHostService.contribution'
import { RemoteSessionChatService } from 'vs/sessions/contrib/remoteSessions/browser/remoteSessionChatService'
import { IRemoteSessionChatService } from 'vs/sessions/contrib/remoteSessions/browser/remoteSessionChatService.service'
import { RemoteSessionService } from 'vs/sessions/contrib/remoteSessions/browser/remoteSessionService'
import { IRemoteSessionService } from 'vs/sessions/contrib/remoteSessions/common/remoteSessions.service'
import { SessionComparisonViewService } from 'vs/sessions/contrib/sessionComparison/browser/sessionComparisonViewService'
import { ISessionComparisonViewService } from 'vs/sessions/contrib/sessionComparison/browser/sessionComparisonViewService.service'
import { SessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService'
import { ISessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService.service'
import { AgentHostFilterService } from 'vs/workbench/contrib/sessions/browser/agentHostFilterService'
import { IAgentHostFilterService } from 'vs/workbench/contrib/sessions/common/agentHostFilter.service'
import { SessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService'
import { ISessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService.service.js'
import { IChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chatViewFactory.service.js'
import { ICustomViewGridPartService } from 'vs/sessions/services/customView/browser/customViewGridPartService.service'
import { CustomViewService } from 'vs/sessions/services/customView/browser/customViewService'
import { ICustomViewService } from 'vs/workbench/contrib/sessions/browser/customView.service'
import { SessionComparisonService } from 'vs/workbench/contrib/sessions/browser/sessionComparisonService'
import { SessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService'
import { ISessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService.service'
import { SessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService'
import { ISessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService.service'
import { SessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService'
import { ISessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService.service'
import { SessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService'
import { ISessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService.service'
import { SessionsManagementService } from 'vs/workbench/contrib/sessions/browser/sessionsManagementService'
import { ISessionsPartService } from 'vs/workbench/services/sessions/browser/sessionsPartService.service'
import { SessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService'
import { ISessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService.service'
import { SessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService'
import { ISessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService.service'
import { SessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService'
import { ISessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService.service.js'
import { SessionsWindowUsageService } from 'vs/sessions/services/sessions/browser/sessionsWindowUsageService'
import { ISessionsWindowUsageService } from 'vs/sessions/services/sessions/browser/sessionsWindowUsageService.service.js'
import { SessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache'
import { ISessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache.service.js'
import { ISessionComparisonService } from 'vs/workbench/contrib/sessions/common/sessionComparison.service'
import { ISessionsManagementService } from 'vs/workbench/contrib/sessions/common/sessionsManagement.service'
import { SessionsWorkspaceFolderLabelService } from 'vs/sessions/services/workspaceFolderLabel/browser/workspaceFolderLabelService'
import { BrowserWindow } from 'vs/workbench/browser/window'
import { AgentHostByokLmHandler } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostByokLmHandler'
import { IAutomationDialogService } from 'vs/workbench/contrib/chat/common/automations/automationDialogService.service.js'
import { IAutomationRunner } from 'vs/workbench/contrib/chat/common/automations/automationRunner.service.js'
import { IAutomationService } from 'vs/workbench/contrib/chat/common/automations/automationService.service.js'
import { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service.js'
import { IWorkbenchLayoutService } from 'vs/workbench/services/layout/browser/layoutService.service'
import { IWorkspaceFolderLabelService } from 'vs/workbench/services/workspaces/common/workspaceFolderLabelService.service'
import { onLayout, onRenderWorkbench } from '../../lifecycle'
import { getWorkbenchContainer } from '../../workbench'
import getBannerServiceOverride from '../viewBanner'
import getViewCommonServiceOverride, {
  type ViewCommonServiceOverrideOptions,
  type WebviewBrowserUriMode
} from '../viewCommon/session'
import getStatusBarServiceOverride from '../viewStatusBar'
import getCommonServiceOverride from './common'
import { observableFromPromise } from 'vs/base/common/observable'
import {
  Extensions as WorkbenchExtensions,
  type IWorkbenchContributionsRegistry
} from 'vs/workbench/common/contributions'
import { Registry } from 'vs/platform/registry/common/platform'
import { IEditorGroupsService } from 'vs/workbench/services/editor/common/editorGroupsService.service'
import { EditorParts } from 'vs/sessions/browser/parts/editorParts'
import getEnvironmentServiceOverride from '../environment.js'
import { agentHostUri } from 'vs/platform/agentHost/common/agentHostFileSystemProvider'
import { agentHostAuthority } from 'vs/platform/agentHost/common/agentHostUri'
import { ILifecycleService } from 'vs/workbench/services/lifecycle/common/lifecycle.service'
import { GetStartedChecklistService } from 'vs/sessions/contrib/getStarted/browser/getStartedChecklistService'
import { PinnedCanvasService } from 'vs/sessions/contrib/canvases/browser/pinnedCanvasService'
import { SessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService'
import { WindowCanvasService } from 'vs/workbench/contrib/sessions/browser/windowCanvasService'
import { WorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService'
import { IGetStartedChecklistService } from 'vs/sessions/contrib/getStarted/browser/getStartedChecklistService.service'
import { IPinnedCanvasService } from 'vs/workbench/contrib/sessions/browser/pinnedCanvases.service'
import { ISessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService.service'
import { IWindowCanvasService } from 'vs/workbench/contrib/sessions/browser/windowCanvas.service'
import { IWorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService.service'
import { IChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener.service'
import { ChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener'
import { ISideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement.service'
import { SideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement'
import { ISessionsNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsNavigationService.service'
import { SessionsServiceNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsServiceNavigationService'
import {
  IFocusedSessionHostService,
  ISessionHostService
} from 'vs/workbench/services/sessions/browser/sessionHost.service'
import {
  FocusedSessionHostService,
  SessionHostService
} from 'vs/workbench/contrib/sessions/browser/sessionHostService'
import { ISessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService.service'
import { SessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService'
import { IScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService.service'
import { ScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService'
import { ISessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/sessionRepositoryPicker.service'
import { DefaultSessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/defaultSessionRepositoryPicker'
import { ISessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/sessionsListPresentation.service'
import { DefaultSessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/defaultSessionsListPresentation'
import { IChangesEditorScope } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
import { NoChangesEditorScope } from 'vs/workbench/contrib/sessions/common/changesViewService'
import { IChatWindowTerminalsService } from 'vs/sessions/contrib/terminal/browser/chatWindowTerminals.service'
import { SessionsChatWindowTerminals } from 'vs/sessions/contrib/terminal/browser/sessionsTerminalContribution'
import { IChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindow.service'
import { ChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindowService'
import { ISessionsHostLayoutService } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService.service'
export * from './common'
import 'vs/sessions/browser/parts/menubar.contribution'
import 'vs/sessions/browser/parts/sessionsPartContent.registration'
import { getColorRegistry } from 'vs/platform/theme/common/colorUtils'
import { PANEL_BACKGROUND } from 'vs/workbench/common/theme'
import { TERMINAL_BACKGROUND_COLOR } from 'vs/workbench/contrib/terminal/common/terminalColorRegistry'
import { agentsPanelBackground } from 'vs/workbench/contrib/sessions/common/theme'
import 'vs/sessions/browser/sessions.web.contribution'
import 'vs/sessions/contrib/accountMenu/browser/account.contribution'
import 'vs/sessions/contrib/aiCustomizationTreeView/browser/aiCustomizationTreeView.contribution'
import 'vs/sessions/contrib/aquarium/browser/aquarium.contribution'
import 'vs/sessions/contrib/automations/browser/automations.contribution'
import 'vs/sessions/contrib/browserView/browser/sessionBrowserView.contribution'
import 'vs/sessions/contrib/canvases/browser/windowCanvases.contribution'
import 'vs/sessions/contrib/changes/browser/changes.contribution'
import 'vs/sessions/contrib/chatDebug/browser/chatDebug.contribution'
import 'vs/sessions/contrib/customViewTest/browser/customViewTest.contribution'
import 'vs/sessions/contrib/editor/browser/diffEditor.sessions.contribution'
import 'vs/sessions/contrib/editor/browser/editor.contribution'
import 'vs/sessions/contrib/editor/browser/emptyFileEditor.contribution'
import 'vs/sessions/contrib/fileTreeView/browser/fileTreeView.contribution'
import 'vs/sessions/contrib/getStarted/browser/getStarted.contribution'
import 'vs/sessions/contrib/files/browser/files.contribution'
import 'vs/sessions/contrib/layout/browser/sessions.layout.contribution'
import 'vs/sessions/contrib/onboardingTours/browser/onboardingTours.contribution'
import 'vs/sessions/contrib/policyBlocked/browser/policyBlocked.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/connectionDiagnostics.contribution'
import 'vs/sessions/contrib/remoteSessions/browser/remoteSessions.contribution'
import 'vs/sessions/contrib/sessionComparison/browser/sessionComparison.contribution'
import 'vs/workbench/contrib/search/browser/search.common.contribution'
import 'vs/sessions/contrib/search/browser/search.contribution'
import 'vs/workbench/contrib/search/browser/searchQuickAccess.contribution'
import 'vs/sessions/contrib/search/browser/searchEditorEmptyState.contribution'
import 'vs/sessions/contrib/sessions/browser/customizationsToolbar.contribution'
import 'vs/sessions/contrib/sessions/browser/sessions.contribution'
import 'vs/sessions/contrib/sessions/browser/sessionsTelemetry.contribution'
import 'vs/sessions/contrib/workspace/browser/workspace.contribution'
import 'vs/sessions/contrib/worktreeSuggestion/browser/worktreeSuggestion.contribution'
import 'vs/sessions/browser/layoutActions'
import 'vs/sessions/contrib/codeReview/browser/codeReview.contributions'
import 'vs/sessions/contrib/providers/agentHost/browser/agentHostForkActions'
import 'vs/sessions/contrib/providers/agentHost/browser/agentHostSessionConfigPicker.contribution'
import 'vs/sessions/contrib/providers/agentHost/browser/agentMergeActions'
import 'vs/sessions/contrib/providers/agentHost/browser/exportDebugLogsAction'
import 'vs/sessions/contrib/providers/agentHost/browser/mobile/mobileChatInputConfigPicker.contribution'
import 'vs/sessions/contrib/terminal/browser/sessionsTerminalContribution'
import 'vs/sessions/contrib/applyCommitsToParentRepo/browser/applyChangesToParentRepo'
import 'vs/sessions/contrib/providers/agentHost/browser/agentHostSessionBranchActions'
import 'vs/workbench/browser/parts/sidebar/sidebarActions'
import 'vs/sessions/contrib/chat/browser/chat.desktop.contribution'
import 'vs/sessions/contrib/chat/browser/chatBackground.contribution'
import 'vs/sessions/contrib/chat/browser/newSideChatAction'
import 'vs/sessions/contrib/chat/browser/runScriptAction'
import 'vs/sessions/contrib/chat/browser/sideChatActivityBar.contribution'
import 'vs/sessions/contrib/chat/browser/sideChatPane.contribution'
import 'vs/sessions/contrib/chatWindow/browser/chatWindow.contribution'
import 'vs/sessions/contrib/chatWindow/browser/chatWindowActions'
import 'vs/sessions/contrib/chatWindow/browser/chatWindowDragOut'
import 'vs/sessions/contrib/providers/agentHost/browser/agentHostSkillButtons.contribution'
import { LifecyclePhase } from 'vs/workbench/services/lifecycle/common/lifecycle'

// Same as vs/sessions/sessions.common.main, which can't be imported
getColorRegistry().updateDefaultColor(PANEL_BACKGROUND, agentsPanelBackground)
getColorRegistry().updateDefaultColor(TERMINAL_BACKGROUND_COLOR, agentsPanelBackground)

function createCustomWorkbench(BaseWorkbench: typeof MobileWorkbench) {
  class CustomWorkbench extends BaseWorkbench {
    constructor(
      options: IWorkbenchOptions | undefined,
      @ILogService logService: ILogService,
      @IInstantiationService private _instantiationService: IInstantiationService
    ) {
      super(getWorkbenchContainer(), options, new ServiceCollection(), logService)

      this.mainContainer.classList.add('monaco-workbench-part')
    }

    protected override registerErrorHandler(logService: ILogService): void {
      // prevent intercepting global error events
      setUnexpectedErrorHandler(createUnexpectedErrorHandler(logService))
    }

    protected override createNotificationsHandlers() {
      this.registerNotificationRowHeight()

      // nothing, it's done in the notification service override
      // Register with Layout
    }

    protected override initServices(): IInstantiationService {
      this._instantiationService.invokeFunction((accessor) => {
        const lifecycleService = accessor.get(ILifecycleService)
        lifecycleService.phase = LifecyclePhase.Ready
      })

      return this._instantiationService
    }
  }

  return CustomWorkbench
}

const CustomMobileWorkbench = createCustomWorkbench(MobileWorkbench)
const CustomWorkbench = new Proxy(createCustomWorkbench(DesktopWorkbench), {
  construct(target, args: ConstructorParameters<typeof CustomMobileWorkbench>) {
    const layout = getSessionsWorkbenchLayout(getClientArea(mainWindow.document.body).width)
    const WorkbenchClass = layout === AgentWorkbenchLayout.Mobile ? CustomMobileWorkbench : target
    return Reflect.construct(WorkbenchClass, args)
  }
})

onLayout(async (accessor) => {
  ;(accessor.get(IWorkbenchLayoutService) as Workbench).startup()
  const detectedFullScreen = detectFullscreen(mainWindow, getWorkbenchContainer())
  setFullscreen(detectedFullScreen != null && !detectedFullScreen.guess, mainWindow)
})
onRenderWorkbench(async (accessor) => {
  accessor.get(IInstantiationService).createInstance(BrowserWindow)
})

const initialProvidersSettled = observableFromPromise(
  Registry.as<IWorkbenchContributionsRegistry>(WorkbenchExtensions.Workbench).whenRestored.then(
    () => true
  )
).map((result) => result.value === true)

class SessionsHostLayoutService implements ISessionsHostLayoutService {
  declare readonly _serviceBrand: undefined

  constructor(@IWorkbenchLayoutService private readonly layoutService: Workbench) {}

  get agentWorkbenchLayout(): ISessionsHostLayoutService['agentWorkbenchLayout'] {
    return this.layoutService.agentWorkbenchLayout
  }

  get sidePane(): ISessionsHostLayoutService['sidePane'] {
    return this.layoutService.sidePane
  }

  revealEditorPartExplicitly: ISessionsHostLayoutService['revealEditorPartExplicitly'] = () =>
    this.layoutService.revealEditorPartExplicitly()

  suppressEditorPartAutoVisibility: ISessionsHostLayoutService['suppressEditorPartAutoVisibility'] =
    () => this.layoutService.suppressEditorPartAutoVisibility()

  isEditorPartAutoVisibilitySuppressed: ISessionsHostLayoutService['isEditorPartAutoVisibilitySuppressed'] =
    () => this.layoutService.isEditorPartAutoVisibilitySuppressed()
}

export type { ViewCommonServiceOverrideOptions, WebviewBrowserUriMode }

export default function getServiceOverride(
  options?: IWorkbenchOptions,
  webviewOptions?: ViewCommonServiceOverrideOptions
): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride(),
    ...getViewCommonServiceOverride(webviewOptions),
    ...getEnvironmentServiceOverride({
      isSessionsWindow: true
    }),
    [IEditorGroupsService.toString()]: new SyncDescriptor(EditorParts, [], false),
    [IWorkbenchLayoutService.toString()]: new SyncDescriptor(CustomWorkbench, [options], false),
    [IWorkspaceFolderLabelService.toString()]: new SyncDescriptor(
      SessionsWorkspaceFolderLabelService,
      [],
      true
    ),
    ...getStatusBarServiceOverride(),
    ...getBannerServiceOverride(),

    [ISessionsSetUpService.toString()]: new SyncDescriptor(SessionsSetUpService, [], true),

    [ICustomViewGridPartService.toString()]: new SyncDescriptor(CustomViewGridParts, [], true),

    [ISessionsPartService.toString()]: new SyncDescriptor(SessionsParts, [], true),

    [IMobileVisualViewport.toString()]: new SyncDescriptor(MobileVisualViewport, [], true),

    // Specific services
    [IRemoteAgentHostLocationPreferenceService.toString()]: new SyncDescriptor(
      RemoteAgentHostLocationPreferenceService,
      [],
      true
    ),
    [IChatDashboardService.toString()]: new SyncDescriptor(ChatDashboardServiceImpl, [], true),
    [IAgentFeedbackService.toString()]: new SyncDescriptor(NullAgentFeedbackService, [], true),
    [IAquariumService.toString()]: new SyncDescriptor(AquariumService, [], true),
    [IAutomationService.toString()]: new SyncDescriptor(
      ProviderAutomationService,
      [initialProvidersSettled],
      true
    ),
    [IAutomationRunner.toString()]: new SyncDescriptor(AutomationRunner, [], true),
    [IAutomationDialogService.toString()]: new SyncDescriptor(AutomationDialogService, [], true),
    [ISessionChangesService.toString()]: new SyncDescriptor(SessionChangesService, [], true),
    [ISessionTaskRunnerRegistry.toString()]: new SyncDescriptor(
      SessionTaskRunnerRegistry,
      [],
      true
    ),
    [ISessionsTasksService.toString()]: new SyncDescriptor(SessionsTasksService, [], true),
    [ICustomizationHarnessService.toString()]: new SyncDescriptor(
      SessionsCustomizationHarnessService,
      [],
      true
    ),
    [IChatViewFactory.toString()]: new SyncDescriptor(DefaultChatViewFactory, [], true),
    [ISessionsChatViewStateService.toString()]: new SyncDescriptor(
      SessionsChatViewStateService,
      [],
      true
    ),
    [ISessionsChatBackgroundService.toString()]: new SyncDescriptor(
      SessionsChatBackgroundService,
      [],
      true
    ),
    [ISessionArchiveNudgeService.toString()]: new SyncDescriptor(
      SessionArchiveNudgeService,
      [],
      true
    ),
    [INewChatVoiceTargetService.toString()]: new SyncDescriptor(
      NewChatVoiceTargetService,
      [],
      true
    ),
    [INewSessionComposerService.toString()]: new SyncDescriptor(
      NewSessionComposerService,
      [],
      true
    ),
    [ISessionChatPillsDebugService.toString()]: new SyncDescriptor(
      SessionChatPillsDebugService,
      [],
      true
    ),
    [IAgentHostByokLmHandler.toString()]: new SyncDescriptor(AgentHostByokLmHandler, [], true),
    [ICodeReviewService.toString()]: new SyncDescriptor(CodeReviewService, [], true),
    [IDiffEditorOptionsService.toString()]: new SyncDescriptor(DiffEditorOptionsService, [], true),
    [IGitHubService.toString()]: new SyncDescriptor(GitHubService, [], true),
    [IPullRequestIconCache.toString()]: new SyncDescriptor(PullRequestIconCache, [], true),
    [ISessionEditorWorkingSetService.toString()]: new SyncDescriptor(
      SessionEditorWorkingSetService,
      [],
      true
    ),
    [IConnectionDiagnosticsService.toString()]: new SyncDescriptor(
      ConnectionDiagnosticsService,
      [],
      true
    ),
    [IDevContainerAgentHostService.toString()]: new SyncDescriptor(
      DevContainerAgentHostService,
      [],
      true
    ),
    [ITunnelAgentHostService.toString()]: new SyncDescriptor(
      BrowserTunnelAgentHostServiceSelector,
      [],
      true
    ),
    [IRemoteSessionService.toString()]: new SyncDescriptor(RemoteSessionService, [], true),
    [IRemoteSessionChatService.toString()]: new SyncDescriptor(RemoteSessionChatService, [], true),
    [ISessionComparisonViewService.toString()]: new SyncDescriptor(
      SessionComparisonViewService,
      [],
      true
    ),
    [ISessionWorktreeCleanupService.toString()]: new SyncDescriptor(
      SessionWorktreeCleanupService,
      [],
      true
    ),
    [IAgentHostFilterService.toString()]: new SyncDescriptor(AgentHostFilterService, [], true),
    [ICustomViewService.toString()]: new SyncDescriptor(CustomViewService, [], true),
    [ISessionComparisonService.toString()]: new SyncDescriptor(SessionComparisonService, [], true),
    [ISessionGroupsService.toString()]: new SyncDescriptor(SessionGroupsService, [], true),
    [ISessionOpenTelemetryService.toString()]: new SyncDescriptor(
      SessionOpenTelemetryService,
      [],
      true
    ),
    [ISessionSectionOrderService.toString()]: new SyncDescriptor(
      SessionSectionOrderService,
      [],
      true
    ),
    [ISessionsListModelService.toString()]: new SyncDescriptor(SessionsListModelService, [], true),
    [ISessionsManagementService.toString()]: new SyncDescriptor(
      SessionsManagementService,
      [],
      true
    ),
    [ISessionsProvidersService.toString()]: new SyncDescriptor(SessionsProvidersService, [], true),
    [ISessionsRecentWorkspacesService.toString()]: new SyncDescriptor(
      SessionsRecentWorkspacesService,
      [],
      true
    ),
    [ISessionsService.toString()]: new SyncDescriptor(SessionsService, [], true),
    [ISessionsWindowUsageService.toString()]: new SyncDescriptor(
      SessionsWindowUsageService,
      [],
      true
    ),
    [ISessionChangesStatsCache.toString()]: new SyncDescriptor(SessionChangesStatsCache, [], true),
    [IGetStartedChecklistService.toString()]: new SyncDescriptor(
      GetStartedChecklistService,
      [],
      true
    ),
    [IPinnedCanvasService.toString()]: new SyncDescriptor(PinnedCanvasService, [], true),
    [ISessionActivityBarActivityService.toString()]: new SyncDescriptor(
      SessionActivityBarActivityService,
      [],
      true
    ),
    [IWindowCanvasService.toString()]: new SyncDescriptor(WindowCanvasService, [], true),
    [IWorktreeSuggestionService.toString()]: new SyncDescriptor(
      WorktreeSuggestionService,
      [],
      true
    ),
    [IChatHostOpenerService.toString()]: new SyncDescriptor(ChatHostOpenerService, [], true),
    [ISideChatPlacementService.toString()]: new SyncDescriptor(SideChatPlacementService, [], true),
    [ISessionsNavigationService.toString()]: new SyncDescriptor(
      SessionsServiceNavigationService,
      [],
      true
    ),
    [ISessionHostService.toString()]: new SyncDescriptor(SessionHostService, [], true),
    [IFocusedSessionHostService.toString()]: new SyncDescriptor(
      FocusedSessionHostService,
      [],
      true
    ),
    [ISessionDraftsService.toString()]: new SyncDescriptor(SessionDraftsService, [], true),
    [IScheduledChatsService.toString()]: new SyncDescriptor(ScheduledChatsService, [], true),
    [ISessionRepositoryPicker.toString()]: new SyncDescriptor(
      DefaultSessionRepositoryPicker,
      [],
      true
    ),
    [ISessionsListPresentation.toString()]: new SyncDescriptor(
      DefaultSessionsListPresentation,
      [],
      true
    ),
    [IChangesEditorScope.toString()]: new SyncDescriptor(NoChangesEditorScope, [], true),
    [IChatWindowTerminalsService.toString()]: new SyncDescriptor(
      SessionsChatWindowTerminals,
      [],
      true
    ),
    [IChatWindowService.toString()]: new SyncDescriptor(ChatWindowService, [], true),
    [ISessionsHostLayoutService.toString()]: new SyncDescriptor(SessionsHostLayoutService, [], true)
  }
}

export { agentHostUri, agentHostAuthority }

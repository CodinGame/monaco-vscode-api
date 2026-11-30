import type { IDefaultAccount } from 'vs/base/common/defaultAccount'
import { type IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { EditorWindowRemoteAgentHostService } from 'vs/platform/agentHost/browser/remoteAgentHostServiceImpl'
import { IRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { NullAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService'
import { IAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService.service'
import { AICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationWorkspaceService'
import { CustomizationHarnessService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationHarnessService'
import { IAICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/common/aiCustomizationWorkspaceService.service'
import { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service'
import { IPromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsService.service'
import { PromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsServiceImpl'
import { InlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver'
import { IInlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver.service'
import { IInlineChatSessionService } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionService.service'
import { InlineChatSessionServiceImpl } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionServiceImpl'
import {
  ChatEntitlement,
  type IChatEntitlementContextState
} from 'vs/workbench/services/chat/common/chatEntitlementService'
import { EditorAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuationEditor'
import { IAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
import { ISessionsHostLayoutService } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService.service'
import { EditorWindowSessionsHostLayout } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsHostLayout'
import { ISessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService.service'
import { EditorWindowSessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsProvidersService'
import { ISessionsManagementService } from 'vs/workbench/contrib/sessions/common/sessionsManagement.service'
import { SessionsManagementService } from 'vs/workbench/contrib/sessions/browser/sessionsManagementService'
import { IChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener.service'
import { ChatHostOpenerService } from 'vs/workbench/services/sessions/browser/chatHostOpener'
import { ISessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache.service'
import { SessionChangesStatsCache } from 'vs/workbench/services/sessions/common/sessionChangesStatsCache'
import { ISessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService.service'
import { SessionOpenTelemetryService } from 'vs/workbench/contrib/sessions/browser/sessionOpenTelemetryService'
import { ISessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService.service'
import { SessionSectionOrderService } from 'vs/workbench/services/sessions/browser/sessionSectionOrderService'
import { ISessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService.service'
import { SessionGroupsService } from 'vs/workbench/contrib/sessions/browser/sessionGroupsService'
import { ISessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService.service'
import { SessionsRecentWorkspacesService } from 'vs/workbench/contrib/sessions/browser/sessionsRecentWorkspacesService'
import { ISessionComparisonService } from 'vs/workbench/contrib/sessions/common/sessionComparison.service'
import { SessionComparisonService } from 'vs/workbench/contrib/sessions/browser/sessionComparisonService'
import { IAgentHostFilterService } from 'vs/workbench/contrib/sessions/common/agentHostFilter.service'
import { AgentHostFilterService } from 'vs/workbench/contrib/sessions/browser/agentHostFilterService'
import { ISessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/sessionRepositoryPicker.service'
import { DefaultSessionRepositoryPicker } from 'vs/workbench/contrib/sessions/browser/defaultSessionRepositoryPicker'
import { ISessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/sessionsListPresentation.service'
import { DefaultSessionsListPresentation } from 'vs/workbench/contrib/sessions/browser/defaultSessionsListPresentation'
import { IPullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache.service'
import { PullRequestIconCache } from 'vs/workbench/contrib/sessions/browser/github/pullRequestIconCache'
import { IAICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount.service'
import { AICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount'
import { IAgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions.service'
import { AgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions'
import { ICustomViewService } from 'vs/workbench/contrib/sessions/browser/customView.service'
import {
  EditorWindowAgentFeedbackService,
  EditorWindowAquariumService,
  EditorWindowAutomationService,
  EditorWindowCodeReviewService,
  EditorWindowCustomViewService,
  EditorWindowPinnedCanvasService,
  EditorWindowSideChatPlacementService
} from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowNullServices'
import { IAutomationService } from 'vs/workbench/contrib/chat/common/automations/automationService.service'
import { IPinnedCanvasService } from 'vs/workbench/contrib/sessions/browser/pinnedCanvases.service'
import { ISideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement.service'
import { IAgentFeedbackService } from 'vs/workbench/contrib/sessions/browser/agentFeedback.service'
import { IAquariumService } from 'vs/workbench/contrib/sessions/browser/aquarium.service'
import { ICodeReviewService } from 'vs/workbench/contrib/sessions/browser/codeReviewService.service'
import { ISessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService.service'
import { SessionsChatViewStateService } from 'vs/workbench/contrib/sessions/browser/chat/chatViewStateService'
import { ISessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService.service'
import { SessionsChatBackgroundService } from 'vs/workbench/contrib/sessions/browser/chatBackgroundService'
import { INewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService.service'
import { NewSessionComposerService } from 'vs/workbench/contrib/sessions/browser/newSessionComposerService'
import { ISessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService.service'
import { SessionActivityBarActivityService } from 'vs/workbench/contrib/sessions/common/sessionActivityBarActivityService'
import { IDiffEditorOptionsService } from 'vs/workbench/services/editor/common/diffEditorOptionsService.service'
import { DiffEditorOptionsService } from 'vs/workbench/services/editor/browser/diffEditorOptionsService'
import { ISessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService.service'
import { SessionsListModelService } from 'vs/workbench/contrib/sessions/browser/sessionsListModelService'
import {
  IFocusedSessionHostService,
  ISessionHost,
  ISessionHostService
} from 'vs/workbench/services/sessions/browser/sessionHost.service'
import {
  FocusedSessionHostService,
  SessionHostService
} from 'vs/workbench/contrib/sessions/browser/sessionHostService'
import { IGitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService.service'
import { GitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService'
import { ISessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService.service'
import { SessionWorktreeCleanupService } from 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanupService'
import { ISessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService.service'
import { SessionDraftsService } from 'vs/workbench/contrib/sessions/browser/sessionDraftsService'
import { IScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService.service'
import { ScheduledChatsService } from 'vs/workbench/contrib/sessions/browser/scheduledChatsService'
import { IChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindow.service'
import { NullChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/nullChatWindowService'
import { IEditorWindowShownChatService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost.service'
import {
  EditorWindowMainSessionHost,
  EditorWindowShownChatService
} from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost'
import { IChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chatViewFactory.service'
import { DefaultChatViewFactory } from 'vs/workbench/contrib/sessions/browser/chat/defaultChatViewFactory'
import { INewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice.service'
import { NewChatVoiceTargetService } from 'vs/workbench/contrib/sessions/browser/chat/newChatVoice'
import { ISessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug.service'
import { SessionChatPillsDebugService } from 'vs/workbench/contrib/sessions/browser/chat/sessionChatInputToolbarDebug'
import { ISessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge.service'
import { SessionArchiveNudgeService } from 'vs/workbench/contrib/sessions/browser/chat/sessionArchiveNudge'
import { IWorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService.service'
import { WorktreeSuggestionService } from 'vs/workbench/contrib/sessions/browser/worktreeSuggestion/worktreeSuggestionService'
import { ISessionChangesService } from 'vs/workbench/services/sessions/common/sessionChangesService.service'
import { SessionChangesService } from 'vs/workbench/contrib/sessionChanges/browser/sessionChangesService'
import { IChangesViewService } from 'vs/workbench/contrib/sessions/common/changesViewService.service'
import { ChangesViewService } from 'vs/workbench/contrib/sessionChanges/browser/changesViewService'
import { ISessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService.service'
import { EditorWindowSessionsService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowSessionsService'
import { ISessionsNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsNavigationService.service'
import { EditorWindowSessionsNavigationHost } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowSessionsNavigationHost'
import { IEditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter.service'
import { EditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter'
import { IEditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime.service'
import { EditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime'
import { IEditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution.service'
import { EditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution'
import { IAgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame.service'
import { AgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame'
import { IAgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart.service'
import { AgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart'
import { IEditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders.service'
import { EditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders'
import { IAgentsViewProvidersService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsViewProviders.service'
import { AgentsViewProvidersService } from 'vs/workbench/contrib/sessions/providers/agentsView/browser/agentsViewProviders.contribution'
import { IAgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver.service'
import { AgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver'
import { IAgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService.service'
import { AgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService'
import getCommonServiceOverride, { type ChatServiceOverrideOptions } from './common.js'
export * from './common.js'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHost.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSettings.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentSessionSettings.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/openSessionLinkOpener.contribution'
import 'vs/workbench/contrib/chat/browser/chat.contribution'
import 'vs/workbench/contrib/chat/browser/chat.view.contribution'
import 'vs/workbench/contrib/chat/browser/onboarding/chatInputSpotlightTour'
import 'vs/workbench/contrib/inlineChat/browser/inlineChat.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktree.contribution'
import 'vs/workbench/contrib/chat/browser/onboarding/agentPickerSpotlight.contribution'
import 'vs/workbench/contrib/sessionChanges/browser/sessionChanges.contribution'
import 'vs/workbench/contrib/sessions/browser/agentsView/agentHostWorktreeChatResolver.contribution'
import 'vs/workbench/contrib/sessions/browser/agentsView/agentHostWorktreeComposerFolders'
import 'vs/workbench/contrib/sessions/browser/chatView/chatViewOpenInChatPart.contribution'
import 'vs/workbench/contrib/sessions/browser/chatView/chatViewSessionsList.contribution'
import 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessions.contribution'
import 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanup.contribution'

export default function getServiceOverride({
  defaultAccount
}: ChatServiceOverrideOptions = {}): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride({ defaultAccount }),
    [IInlineChatSessionService.toString()]: new SyncDescriptor(
      InlineChatSessionServiceImpl,
      [],
      true
    ),
    [IPromptsService.toString()]: new SyncDescriptor(PromptsService, [], true),
    [IAICustomizationWorkspaceService.toString()]: new SyncDescriptor(
      AICustomizationWorkspaceService,
      [],
      true
    ),

    [ICustomizationHarnessService.toString()]: new SyncDescriptor(
      CustomizationHarnessService,
      [],
      true
    ),
    [IRemoteAgentHostService.toString()]: new SyncDescriptor(
      EditorWindowRemoteAgentHostService,
      [],
      true
    ),
    [IAgentHostCustomizationService.toString()]: new SyncDescriptor(
      NullAgentHostCustomizationService,
      [],
      true
    ),
    [IInlineChatSessionResolver.toString()]: new SyncDescriptor(
      InlineChatSessionResolver,
      [],
      true
    ),
    [IAgentHostPolicyContinuationPresenter.toString()]: new SyncDescriptor(
      EditorAgentHostPolicyContinuationPresenter,
      [],
      true
    ),
    [ISessionsHostLayoutService.toString()]: new SyncDescriptor(
      EditorWindowSessionsHostLayout,
      [],
      true
    ),
    [ISessionsProvidersService.toString()]: new SyncDescriptor(
      EditorWindowSessionsProvidersService,
      [],
      true
    ),
    [ISessionsManagementService.toString()]: new SyncDescriptor(
      SessionsManagementService,
      [],
      true
    ),
    [IChatHostOpenerService.toString()]: new SyncDescriptor(ChatHostOpenerService, [], true),
    [ISessionChangesStatsCache.toString()]: new SyncDescriptor(SessionChangesStatsCache, [], true),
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
    [ISessionGroupsService.toString()]: new SyncDescriptor(SessionGroupsService, [], true),
    [ISessionsRecentWorkspacesService.toString()]: new SyncDescriptor(
      SessionsRecentWorkspacesService,
      [],
      true
    ),
    [ISessionComparisonService.toString()]: new SyncDescriptor(SessionComparisonService, [], true),
    [IAgentHostFilterService.toString()]: new SyncDescriptor(AgentHostFilterService, [], true),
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
    [IPullRequestIconCache.toString()]: new SyncDescriptor(PullRequestIconCache, [], true),
    [IAICustomizationMcpServerCountService.toString()]: new SyncDescriptor(
      AICustomizationMcpServerCountService,
      [],
      true
    ),
    [IAgentsWindowExtensionSuggestionsService.toString()]: new SyncDescriptor(
      AgentsWindowExtensionSuggestionsService,
      [],
      true
    ),
    [ICustomViewService.toString()]: new SyncDescriptor(EditorWindowCustomViewService, [], true),
    [IAutomationService.toString()]: new SyncDescriptor(EditorWindowAutomationService, [], true),
    [IPinnedCanvasService.toString()]: new SyncDescriptor(
      EditorWindowPinnedCanvasService,
      [],
      true
    ),
    [ISideChatPlacementService.toString()]: new SyncDescriptor(
      EditorWindowSideChatPlacementService,
      [],
      true
    ),
    [IAgentFeedbackService.toString()]: new SyncDescriptor(
      EditorWindowAgentFeedbackService,
      [],
      true
    ),
    [IAquariumService.toString()]: new SyncDescriptor(EditorWindowAquariumService, [], true),
    [ICodeReviewService.toString()]: new SyncDescriptor(EditorWindowCodeReviewService, [], true),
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
    [INewSessionComposerService.toString()]: new SyncDescriptor(
      NewSessionComposerService,
      [],
      true
    ),
    [ISessionActivityBarActivityService.toString()]: new SyncDescriptor(
      SessionActivityBarActivityService,
      [],
      true
    ),
    [IDiffEditorOptionsService.toString()]: new SyncDescriptor(DiffEditorOptionsService, [], true),
    [ISessionsListModelService.toString()]: new SyncDescriptor(SessionsListModelService, [], true),
    [ISessionHostService.toString()]: new SyncDescriptor(SessionHostService, [], true),
    [IFocusedSessionHostService.toString()]: new SyncDescriptor(
      FocusedSessionHostService,
      [],
      true
    ),
    [IGitHubService.toString()]: new SyncDescriptor(GitHubService, [], true),
    [ISessionWorktreeCleanupService.toString()]: new SyncDescriptor(
      SessionWorktreeCleanupService,
      [],
      true
    ),
    [ISessionDraftsService.toString()]: new SyncDescriptor(SessionDraftsService, [], true),
    [IScheduledChatsService.toString()]: new SyncDescriptor(ScheduledChatsService, [], true),
    [IChatWindowService.toString()]: new SyncDescriptor(NullChatWindowService, [], true),
    [IEditorWindowShownChatService.toString()]: new SyncDescriptor(
      EditorWindowShownChatService,
      [],
      true
    ),
    [ISessionHost.toString()]: new SyncDescriptor(EditorWindowMainSessionHost, [], false),
    [IChatViewFactory.toString()]: new SyncDescriptor(DefaultChatViewFactory, [], true),
    [INewChatVoiceTargetService.toString()]: new SyncDescriptor(
      NewChatVoiceTargetService,
      [],
      true
    ),
    [ISessionChatPillsDebugService.toString()]: new SyncDescriptor(
      SessionChatPillsDebugService,
      [],
      true
    ),
    [ISessionArchiveNudgeService.toString()]: new SyncDescriptor(
      SessionArchiveNudgeService,
      [],
      true
    ),
    [IWorktreeSuggestionService.toString()]: new SyncDescriptor(
      WorktreeSuggestionService,
      [],
      true
    ),
    [ISessionChangesService.toString()]: new SyncDescriptor(SessionChangesService, [], true),
    [IChangesViewService.toString()]: new SyncDescriptor(ChangesViewService, [], true),
    [ISessionsService.toString()]: new SyncDescriptor(EditorWindowSessionsService, [], true),
    [ISessionsNavigationService.toString()]: new SyncDescriptor(
      EditorWindowSessionsNavigationHost,
      [],
      true
    ),
    [IEditorWindowSessionsPresenterService.toString()]: new SyncDescriptor(
      EditorWindowSessionsPresenterService,
      [],
      true
    ),
    [IEditorWindowSessionsRuntime.toString()]: new SyncDescriptor(
      EditorWindowSessionsRuntime,
      [],
      true
    ),
    [IEditorWindowChatPartService.toString()]: new SyncDescriptor(
      EditorWindowChatPartService,
      [],
      true
    ),
    [IAgentsChatPartFrame.toString()]: new SyncDescriptor(AgentsChatPartFrame, [], true),
    [IAgentsChatPartService.toString()]: new SyncDescriptor(AgentsChatPartService, [], true),
    [IEditorWindowComposerFoldersService.toString()]: new SyncDescriptor(
      EditorWindowComposerFoldersService,
      [],
      true
    ),
    [IAgentHostWorktreeChatResolverService.toString()]: new SyncDescriptor(
      AgentHostWorktreeChatResolverService,
      [],
      true
    ),
    [IAgentHostWorktreeLocations.toString()]: new SyncDescriptor(
      AgentHostWorktreeLocations,
      [],
      true
    ),
    [IAgentsViewProvidersService.toString()]: new SyncDescriptor(
      AgentsViewProvidersService,
      [],
      true
    )
  }
}

export { ChatEntitlement, type IChatEntitlementContextState, type IDefaultAccount }

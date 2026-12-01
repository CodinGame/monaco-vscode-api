import type { IDefaultAccount } from 'vs/base/common/defaultAccount'
import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { AgentHostConnectionsService } from 'vs/platform/agentHost/browser/agentHostConnectionsService'
import { IAgentHostConnectionsService } from 'vs/platform/agentHost/common/agentHostConnectionsService.service'
import { IAgentHostEnablementService } from 'vs/platform/agentHost/common/agentHostEnablementService.service'
import { IAgentHostResourceService } from 'vs/platform/agentHost/common/agentHostResourceService.service'
import { IAgentHostService } from 'vs/platform/agentHost/common/agentService.service'
import { ICustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/customizationMarketplaceService.service'
import { IPlatformCustomizationMarketplaceService } from 'vs/platform/customizationMarketplace/common/platformCustomizationMarketplaceService.service'
import { ILinkPresentationService } from 'vs/platform/dataChannel/common/dataChannel.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { AgentNetworkFilterService } from 'vs/platform/networkFilter/common/networkFilterService'
import { IAgentNetworkFilterService } from 'vs/platform/networkFilter/common/networkFilterService.service'
import { NullSandboxHelperService } from 'vs/platform/sandbox/browser/sandboxHelperService'
import { ISandboxHelperService } from 'vs/platform/sandbox/common/sandboxHelperService.service'
import { ChatAccessibilityService } from 'vs/workbench/contrib/chat/browser/accessibility/chatAccessibilityService'
import { BrowserAgentHostDebugLogsExportService } from 'vs/workbench/contrib/chat/browser/actions/exportAgentHostDebugLogsAction'
import { IAgentHostDebugLogsExportService } from 'vs/workbench/contrib/chat/browser/actions/exportAgentHostDebugLogsAction.service'
import { AgentPluginRepositoryService } from 'vs/workbench/contrib/chat/browser/agentPluginRepositoryService'
import { AgentHostActiveClientService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostActiveClientService'
import { IAgentHostActiveClientService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostActiveClientService.service'
import { AgentHostImportConversationStore } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostImportConversationStore'
import { IAgentHostImportConversationStore } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostImportConversationStore.service'
import { AgentHostNewSessionFolderService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostNewSessionFolderService'
import { IAgentHostNewSessionFolderService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostNewSessionFolderService.service'
import { AgentHostProtectedResourcesService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostProtectedResourcesService'
import { IAgentHostProtectedResourcesService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostProtectedResourcesService.service'
import { AgentHostSessionWorkingDirectoryResolver } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectoryResolver'
import { IAgentHostSessionWorkingDirectoryResolver } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectoryResolver.service'
import { AgentHostSessionWorkingDirectorySynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectorySynchronizer'
import { IAgentHostSessionWorkingDirectorySynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSessionWorkingDirectorySynchronizer.service'
import { AgentHostShellInitSynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostShellInitSynchronizer'
import { IAgentHostShellInitSynchronizer } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostShellInitSynchronizer.service'
import { AgentHostToolSetEnablementService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostToolSetEnablementService'
import { IAgentHostToolSetEnablementService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostToolSetEnablementService.service'
import { AgentHostUntitledProvisionalSessionService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostUntitledProvisionalSessionService'
import { IAgentHostUntitledProvisionalSessionService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostUntitledProvisionalSessionService.service'
import { ChatTerminalOutputTextModelService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/chatTerminalOutputTextModelContentProvider'
import { IChatTerminalOutputTextModelService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/chatTerminalOutputTextModelContentProvider.service'
import { AgentSessionsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsService'
import { IAgentSessionsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentSessionsService.service'
import { AgentSessionProjectionService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentSessionProjectionService'
import { IAgentSessionProjectionService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentSessionProjectionService.service'
import { AgentTitleBarStatusService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentTitleBarStatusService'
import { IAgentTitleBarStatusService } from 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentTitleBarStatusService.service'
import { SessionSummaryHoverService } from 'vs/workbench/contrib/chat/browser/agentSessions/sessionSummaryHoverService'
import { ISessionSummaryHoverService } from 'vs/workbench/contrib/chat/browser/agentSessions/sessionSummaryHoverService.service'
import { CopilotConnectorsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotConnectorsService'
import { ICopilotConnectorsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotConnectorsService.service'
import { CustomizationMarketplaceInstallService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationMarketplaceInstallService'
import {
  CustomizationMarketplaceWorkbenchService,
  PlatformCustomizationMarketplaceWorkbenchService
} from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationMarketplaceWorkbenchService'
import { CustomizationMigrationService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationMigrationServiceImpl'
import { CustomizationsTelemetryService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationsTelemetryService'
import { ICustomizationsTelemetryService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationsTelemetryService.service'
import { ChatAttachmentResolveService } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentResolveService'
import { IChatAttachmentResolveService } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentResolveService.service'
import { DefaultChatAttachmentWidgetRegistry } from 'vs/workbench/contrib/chat/browser/attachments/defaultChatAttachmentWidgetRegistry'
import { IChatAttachmentWidgetRegistry } from 'vs/workbench/contrib/chat/browser/attachments/chatAttachmentWidgetRegistry.service'
import { ChatContextPickService } from 'vs/workbench/contrib/chat/browser/attachments/chatContextPickService'
import { IChatContextPickService } from 'vs/workbench/contrib/chat/browser/attachments/chatContextPickService.service'
import { ChatPasteTargetService } from 'vs/workbench/contrib/chat/browser/attachments/chatPasteTargetService'
import { ChatVariablesService } from 'vs/workbench/contrib/chat/browser/attachments/chatVariables'
import {
  IChatAccessibilityService,
  IChatCodeBlockContextProviderService,
  IChatPasteTargetService,
  IChatWidgetService,
  IQuickChatService
} from 'vs/workbench/contrib/chat/browser/chat.service'
import { IChatEditPresentationService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatEditPresentation.service'
import { DefaultChatEditPresentationService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/defaultChatEditPresentation'
import { IScreenshotToolService } from 'vs/workbench/contrib/screenshotTool/browser/screenshotTool.service'
import { ScreenshotToolService } from 'vs/workbench/contrib/screenshotTool/browser/screenshotToolService'
import { IChatViewHostService } from 'vs/workbench/contrib/chat/browser/chatViewHost.service'
import { ChatViewHostService } from 'vs/workbench/contrib/chat/browser/widgetHosts/viewPane/chatViewHostService'
import { IChatUserImageAttachmentService } from 'vs/workbench/contrib/chat/browser/attachments/chatUserImageAttachments.service'
import { ChatUserImageAttachmentService } from 'vs/workbench/contrib/chat/browser/attachments/chatUserImageAttachments'
import { IChatViewSessionsListService } from 'vs/workbench/contrib/chat/common/chatViewSessionsListService.service'
import { ChatViewSessionsListService } from 'vs/workbench/contrib/chat/common/chatViewSessionsListService'
import { ICustomizationInstallationConfigurationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/customizationInstallationConfigurationService.service'
import { CustomizationInstallationConfigurationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/customizationInstallationConfigurationService'
import { ILocalChatAvailabilityService } from 'vs/workbench/contrib/chat/common/localChatAvailability.service'
import { LocalChatAvailabilityService } from 'vs/workbench/contrib/chat/common/localChatAvailability'
import { IWorktreeSendChoiceTargetService } from 'vs/workbench/contrib/chat/browser/agentSessions/worktreeSendChoiceTarget.service'
import { WorktreeSendChoiceTargetService } from 'vs/workbench/contrib/chat/browser/agentSessions/worktreeSendChoiceTarget'
import { IAgentHostWorktreeLocationsCache } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeFolderChoices.service'
import { AgentHostWorktreeLocationsCache } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeFolderChoices'
import { IAgentHostWorktreeSendChoiceService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeSendChoice.service'
import { AgentHostWorktreeSendChoice } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeSendChoice'
import { IRemoteGitHubEnvironmentSharingService } from 'vs/platform/agentHost/common/missionControlEnvironment.service'
import { RemoteGitHubEnvironmentSharingService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteGitHubEnvironmentSharingService'
import { IExtensionRemoteAgentHostsService } from 'vs/platform/agentHost/common/extensionRemoteAgentHosts.service'
import { ExtensionRemoteAgentHostsService } from 'vs/platform/agentHost/common/extensionRemoteAgentHosts'
import { ISessionAttentionService } from 'vs/workbench/contrib/sessions/common/sessionAttentionService.service'
import { SessionAttentionService } from 'vs/workbench/contrib/sessions/browser/sessionAttentionService'
import { ISessionsViewLocator } from 'vs/workbench/contrib/sessions/browser/views/sessionsView.service'
import { SessionsViewLocator } from 'vs/workbench/contrib/sessions/browser/views/sessionsView'
import { INewSessionWorktreeSendChoiceService } from 'vs/workbench/contrib/sessions/browser/chat/newSessionWorktreeSendChoice.service'
import { NewSessionWorktreeSendChoiceService } from 'vs/workbench/contrib/sessions/browser/chat/newSessionWorktreeSendChoice'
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
import 'vs/workbench/contrib/chat/browser/chat.shared.contribution'
import { ChatEditingExplanationModelManager } from 'vs/workbench/contrib/chat/browser/chatEditing/chatEditingExplanationModelManager'
import { IChatEditingExplanationModelManager } from 'vs/workbench/contrib/chat/browser/chatEditing/chatEditingExplanationModelManager.service'
import { ChatEditingService } from 'vs/workbench/contrib/chat/browser/chatEditing/chatEditingServiceImpl'
import { ChatGoalSummaryService } from 'vs/workbench/contrib/chat/browser/chatGoalSummaryService'
import { IChatGoalSummaryService } from 'vs/workbench/contrib/chat/browser/chatGoalSummaryService.service'
import { ChatImageCarouselService } from 'vs/workbench/contrib/chat/browser/chatImageCarouselService'
import { IChatImageCarouselService } from 'vs/workbench/contrib/chat/browser/chatImageCarouselService.service'
import { ChatOutputRendererService } from 'vs/workbench/contrib/chat/browser/chatOutputItemRenderer'
import { IChatOutputRendererService } from 'vs/workbench/contrib/chat/browser/chatOutputItemRenderer.service'
import { ChatPetService } from 'vs/workbench/contrib/chat/browser/chatPetService'
import { IChatPetService } from 'vs/workbench/contrib/chat/browser/chatPetService.service'
import { IChatResponseFileChangesService } from 'vs/workbench/contrib/chat/browser/chatResponseFileChangesService.service'
import { ChatSessionsService } from 'vs/workbench/contrib/chat/browser/chatSessions/chatSessions.contribution'
import { ChatStatusItemService } from 'vs/workbench/contrib/chat/browser/chatStatus/chatStatusItemService'
import { IChatStatusItemService } from 'vs/workbench/contrib/chat/browser/chatStatus/chatStatusItemService.service'
import { ChatSubmitRequestHandlerService } from 'vs/workbench/contrib/chat/browser/chatSubmitRequestHandlerService'
import { IChatSubmitRequestHandlerService } from 'vs/workbench/contrib/chat/browser/chatSubmitRequestHandlerService.service'
import { ChatTipService } from 'vs/workbench/contrib/chat/browser/chatTipService'
import { IChatTipService } from 'vs/workbench/contrib/chat/browser/chatTipService.service'
import { ChatUserInteractionOTelService } from 'vs/workbench/contrib/chat/browser/chatUserInteractionOTel'
import { IChatUserInteractionOTelService } from 'vs/workbench/contrib/chat/browser/chatUserInteractionOTel.service'
import { ChatCodeBlockContextProviderService } from 'vs/workbench/contrib/chat/browser/codeBlockContextProviderService'
import { ChatContextService } from 'vs/workbench/contrib/chat/browser/contextContrib/chatContextService'
import { IChatContextService } from 'vs/workbench/contrib/chat/browser/contextContrib/chatContextService.service'
import { EditorChatResponseFileChangesService } from 'vs/workbench/contrib/chat/browser/editorChatResponseFileChangesService'
import { ChatHarnessSwitchFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatHarnessSwitchFeedbackSurveyService'
import { IChatHarnessSwitchFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatHarnessSwitchFeedbackSurveyService.service'
import { ChatModelFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatModelFeedbackSurveyService'
import { IChatModelFeedbackSurveyService } from 'vs/workbench/contrib/chat/browser/feedbackSurvey/chatModelFeedbackSurveyService.service'
import { LanguageModelsConfigurationService } from 'vs/workbench/contrib/chat/browser/languageModelsConfigurationService'
import { PlanReviewFeedbackService } from 'vs/workbench/contrib/chat/browser/planReviewFeedback/planReviewFeedbackService'
import { IPlanReviewFeedbackService } from 'vs/workbench/contrib/chat/browser/planReviewFeedback/planReviewFeedbackService.service'
import { BrowserPluginGitCommandService } from 'vs/workbench/contrib/chat/browser/pluginGitCommandService'
import { PluginInstallService } from 'vs/workbench/contrib/chat/browser/pluginInstallService'
import { RemoteAgentHostAuthenticationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostAuthentication'
import { IRemoteAgentHostAuthenticationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostAuthentication.service'
import { RemoteAgentHostConnectionCustomizationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostConnectionCustomization'
import { IRemoteAgentHostConnectionCustomizationService } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostConnectionCustomization.service'
import { DictationOnboardingService } from 'vs/workbench/contrib/chat/browser/speechToText/dictationOnboarding'
import { IDictationOnboardingService } from 'vs/workbench/contrib/chat/browser/speechToText/dictationOnboarding.service'
import { ChatToolRiskAssessmentService } from 'vs/workbench/contrib/chat/browser/tools/chatToolRiskAssessmentService'
import { IChatToolRiskAssessmentService } from 'vs/workbench/contrib/chat/browser/tools/chatToolRiskAssessmentService.service'
import { LanguageModelToolsConfirmationService } from 'vs/workbench/contrib/chat/browser/tools/languageModelToolsConfirmationService'
import { LanguageModelToolsService } from 'vs/workbench/contrib/chat/browser/tools/languageModelToolsService'
import { ToolResultCompressorService } from 'vs/workbench/contrib/chat/browser/tools/toolResultCompressorService'
import { ChatMarkdownAnchorService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatMarkdownAnchorService'
import { IChatMarkdownAnchorService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatMarkdownAnchorService.service'
import { ChatOutputPartStateCache } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatOutputPartStateCache'
import { IChatOutputPartStateCache } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatOutputPartStateCache.service'
import { CodeCompareModelService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatTextEditContentPart'
import { ICodeCompareModelService } from 'vs/workbench/contrib/chat/browser/widget/chatContentParts/chatTextEditContentPart.service'
import { ChatLayoutService } from 'vs/workbench/contrib/chat/browser/widget/chatLayoutService'
import { ChatPetWidgetService } from 'vs/workbench/contrib/chat/browser/widget/chatPetWidgetService'
import { IChatPetWidgetService } from 'vs/workbench/contrib/chat/browser/widget/chatPetWidgetService.service'
import { ChatWidgetService } from 'vs/workbench/contrib/chat/browser/widget/chatWidgetService'
import { ChatInputNoticeHubService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNoticeHub'
import { IChatInputNoticeHubService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNoticeHub.service'
import { ChatInputNotificationService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNotificationService'
import { IChatInputNotificationService } from 'vs/workbench/contrib/chat/browser/widget/input/chatInputNotificationService.service'
import { ChatPhoneInputPresenterService } from 'vs/workbench/contrib/chat/browser/widget/input/chatPhoneInputPresenter'
import { IChatPhoneInputPresenter } from 'vs/workbench/contrib/chat/browser/widget/input/chatPhoneInputPresenter.service'
import { QuickChatService } from 'vs/workbench/contrib/chat/browser/widgetHosts/chatQuick'
import { IChatVariablesService } from 'vs/workbench/contrib/chat/common/attachments/chatVariables.service'
import { IChatDebugService } from 'vs/workbench/contrib/chat/common/chatDebugService.service'
import { ChatDebugServiceImpl } from 'vs/workbench/contrib/chat/common/chatDebugServiceImpl'
import { ChatModeService } from 'vs/workbench/contrib/chat/common/chatModes'
import { IChatModeService } from 'vs/workbench/contrib/chat/common/chatModes.service'
import { ChatRequestOriginService } from 'vs/workbench/contrib/chat/common/chatRequestOrigin'
import { IChatRequestOriginService } from 'vs/workbench/contrib/chat/common/chatRequestOrigin.service'
import { IChatService } from 'vs/workbench/contrib/chat/common/chatService/chatService.service'
import { ChatService } from 'vs/workbench/contrib/chat/common/chatService/chatServiceImpl'
import { IChatSessionsService } from 'vs/workbench/contrib/chat/common/chatSessionsService.service'
import { ChatSideChatService } from 'vs/workbench/contrib/chat/common/chatSideChatService'
import { IChatSideChatService } from 'vs/workbench/contrib/chat/common/chatSideChatService.service'
import { ICustomizationMarketplaceInstallService } from 'vs/workbench/contrib/chat/common/customizationMarketplaceInstallService.service'
import { CodeMapperService } from 'vs/workbench/contrib/chat/common/editing/chatCodeMapperService'
import { ICodeMapperService } from 'vs/workbench/contrib/chat/common/editing/chatCodeMapperService.service'
import { IChatEditingService } from 'vs/workbench/contrib/chat/common/editing/chatEditingService.service'
import { LanguageModelIgnoredFilesService } from 'vs/workbench/contrib/chat/common/ignoredFiles'
import { ILanguageModelIgnoredFilesService } from 'vs/workbench/contrib/chat/common/ignoredFiles.service'
import { LanguageModelStatsService } from 'vs/workbench/contrib/chat/common/languageModelStats'
import { ILanguageModelStatsService } from 'vs/workbench/contrib/chat/common/languageModelStats.service'
import { LanguageModelsService } from 'vs/workbench/contrib/chat/common/languageModels'
import { ILanguageModelsService } from 'vs/workbench/contrib/chat/common/languageModels.service'
import { ILanguageModelsConfigurationService } from 'vs/workbench/contrib/chat/common/languageModelsConfiguration.service'
import { ChatTransferService } from 'vs/workbench/contrib/chat/common/model/chatTransferService'
import { IChatTransferService } from 'vs/workbench/contrib/chat/common/model/chatTransferService.service'
import {
  ChatAgentNameService,
  ChatAgentService
} from 'vs/workbench/contrib/chat/common/participants/chatAgents'
import {
  IChatAgentNameService,
  IChatAgentService
} from 'vs/workbench/contrib/chat/common/participants/chatAgents.service'
import { ChatSlashCommandService } from 'vs/workbench/contrib/chat/common/participants/chatSlashCommands'
import { IChatSlashCommandService } from 'vs/workbench/contrib/chat/common/participants/chatSlashCommands.service'
import { AgentPluginEnablementService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginEnablement'
import { IAgentPluginEnablementService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service'
import { IAgentPluginRepositoryService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginRepositoryService.service'
import { IAgentPluginService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginService.service'
import { AgentPluginService } from 'vs/workbench/contrib/chat/common/plugins/agentPluginServiceImpl'
import { IPluginGitService } from 'vs/workbench/contrib/chat/common/plugins/pluginGitService.service'
import { IPluginInstallService } from 'vs/workbench/contrib/chat/common/plugins/pluginInstallService.service'
import { PluginMarketplaceService } from 'vs/workbench/contrib/chat/common/plugins/pluginMarketplaceService'
import { IPluginMarketplaceService } from 'vs/workbench/contrib/chat/common/plugins/pluginMarketplaceService.service'
import { WorkspacePluginSettingsService } from 'vs/workbench/contrib/chat/common/plugins/workspacePluginSettingsService'
import { IWorkspacePluginSettingsService } from 'vs/workbench/contrib/chat/common/plugins/workspacePluginSettingsService.service'
import { ICustomizationMigrationService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationService.service'
import { CustomizationMigrationTelemetryService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationTelemetryService'
import { ICustomizationMigrationTelemetryService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/customizationMigrationTelemetryService.service'
import { SessionChatPillVisibility } from 'vs/workbench/contrib/chat/common/sessionChatPills'
import { ISessionChatPillVisibilityService } from 'vs/workbench/contrib/chat/common/sessionChatPills.service'
import { ChatArtifactsService } from 'vs/workbench/contrib/chat/common/tools/chatArtifactsService'
import { IChatArtifactsService } from 'vs/workbench/contrib/chat/common/tools/chatArtifactsService.service'
import { ChatTodoListService } from 'vs/workbench/contrib/chat/common/tools/chatTodoListService'
import { IChatTodoListService } from 'vs/workbench/contrib/chat/common/tools/chatTodoListService.service'
import { ILanguageModelToolsConfirmationService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsConfirmationService.service'
import { ILanguageModelToolsService } from 'vs/workbench/contrib/chat/common/tools/languageModelToolsService.service'
import { IToolResultCompressor } from 'vs/workbench/contrib/chat/common/tools/toolResultCompressor.service'
import { IChatLayoutService } from 'vs/workbench/contrib/chat/common/widget/chatLayoutService.service'
import { ChatResponseResourceFileSystemProvider } from 'vs/workbench/contrib/chat/common/widget/chatResponseResourceFileSystemProvider'
import { IChatResponseResourceFileSystemProvider } from 'vs/workbench/contrib/chat/common/widget/chatResponseResourceFileSystemProvider.service'
import { ChatWidgetHistoryService } from 'vs/workbench/contrib/chat/common/widget/chatWidgetHistoryService'
import { IChatWidgetHistoryService } from 'vs/workbench/contrib/chat/common/widget/chatWidgetHistoryService.service'
import { IAiEditTelemetryService } from 'vs/workbench/contrib/editTelemetry/browser/telemetry/aiEditTelemetry/aiEditTelemetryService.service'
import { AiEditTelemetryServiceImpl } from 'vs/workbench/contrib/editTelemetry/browser/telemetry/aiEditTelemetry/aiEditTelemetryServiceImpl'
import { RemoteCodingAgentsService } from 'vs/workbench/contrib/remoteCodingAgents/common/remoteCodingAgentsService'
import { IRemoteCodingAgentsService } from 'vs/workbench/contrib/remoteCodingAgents/common/remoteCodingAgentsService.service'
import { AgentHostTerminalService } from 'vs/workbench/contrib/terminal/browser/agentHostTerminalService'
import { IAgentHostTerminalService } from 'vs/workbench/contrib/terminal/browser/agentHostTerminalService.service'
import { ITerminalChatService } from 'vs/workbench/contrib/terminal/browser/terminal.service'
import { TerminalChatService } from 'vs/workbench/contrib/terminalContrib/chat/browser/terminalChatService'
import { TerminalChatSessionResolver } from 'vs/workbench/contrib/terminalContrib/chat/browser/terminalChatSessionResolver'
import { ITerminalChatSessionResolver } from 'vs/workbench/contrib/terminalContrib/chat/browser/terminalChatSessionResolver.service'
import {
  ITerminalSandboxService,
  TerminalSandboxService
} from 'vs/workbench/contrib/terminalContrib/chatAgentTools/common/terminalSandboxService'
import { AgentSdkSetupService } from 'vs/workbench/services/agentHost/browser/agentSdkSetupService'
import { IAgentSdkSetupService } from 'vs/workbench/services/agentHost/browser/agentSdkSetupService.service'
import { CodexAccountService } from 'vs/workbench/services/agentHost/browser/codexAccountService'
import { ICodexAccountService } from 'vs/workbench/services/agentHost/browser/codexAccountService.service'
import { CodexContinuationService } from 'vs/workbench/services/agentHost/browser/codexContinuationService'
import { ICodexContinuationService } from 'vs/workbench/services/agentHost/browser/codexContinuationService.service'
import { EditorRemoteAgentHostServiceClient } from 'vs/workbench/services/agentHost/browser/editorRemoteAgentHostServiceClient'
import { WebAgentHostEnablementService } from 'vs/workbench/services/agentHost/browser/webAgentHostEnablementService'
import { AgentHostFileSystemService } from 'vs/workbench/services/agentHost/common/agentHostFileSystemService'
import { IAgentHostFileSystemService } from 'vs/workbench/services/agentHost/common/agentHostFileSystemService.service'
import { AgentHostResourceService } from 'vs/workbench/services/agentHost/common/agentHostResourceService'
import {
  ChatEntitlement,
  ChatEntitlementService,
  type IChatEntitlementContextState
} from 'vs/workbench/services/chat/common/chatEntitlementService'
import { IChatEntitlementService } from 'vs/workbench/services/chat/common/chatEntitlementService.service'
import { LinkPresentationService } from 'vs/workbench/services/dataChannel/browser/dataChannelService'
import { AgentHostByokLmHandler } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostByokLmHandler'
import { IAgentHostByokLmHandler } from 'vs/platform/agentHost/common/agentHostByokLm.service'
import { IDefaultAccountService } from 'vs/platform/defaultAccount/common/defaultAccount.service'
import { Event } from 'vs/base/common/event'
import { MANAGED_SETTINGS_FRESHNESS_NOT_REQUIRED } from 'vs/platform/defaultAccount/common/defaultAccount'
import { IAICustomizationItemsModel } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationItemsModel.service'
import { AICustomizationItemsModel } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationItemsModel'
import { RemoteAgentHostAuthenticationResolver } from 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHostAuthenticationResolver'
import { AgentHostMcpAppToolsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostMcpAppToolsService'
import { AgentHostMcpOAuthMetadataService } from 'vs/platform/agentHost/common/agentHostMcpOAuthMetadataService'
import { AgentHostPolicyContinuationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation'
import { ArtifactIntegrationRegistry } from 'vs/platform/artifactIntegrations/common/artifactIntegrationRegistry'
import { ChatOpenDiagnosticsService } from 'vs/workbench/contrib/chat/common/chatOpenDiagnosticsService'
import { ChatSessionReviewPreferencesService } from 'vs/workbench/contrib/chat/common/editing/chatSessionReviewPreferences'
import { ChatThinkingTitleService } from 'vs/workbench/contrib/chat/common/chatThinkingTitleService'
import { ChatUtilityModelService } from 'vs/workbench/contrib/chat/common/chatUtilityModelService'
import { ComputerUseSetupService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/computerUseSetup'
import { CopilotExtensionsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotExtensionsService'
import { WorkbenchCopilotHomeService } from 'vs/workbench/services/environment/common/copilotHomeService'
import { LocalModelService } from 'vs/workbench/services/agentHost/browser/localModelService'
import { IAgentHostAdvertisedAuthenticationResolver } from 'vs/platform/agentHost/common/agentHostAdvertisedAuthentication.service'
import { IAgentHostMcpAppToolsService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostMcpAppToolsService.service'
import { IAgentHostMcpOAuthMetadataService } from 'vs/platform/agentHost/common/agentHostMcpOAuthMetadataService.service'
import { IAgentHostPolicyContinuationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
import { IArtifactIntegrationRegistry } from 'vs/platform/artifactIntegrations/common/artifactIntegrationRegistry.service'
import { IChatOpenDiagnosticsService } from 'vs/workbench/contrib/chat/common/chatOpenDiagnosticsService.service'
import { IChatSessionReviewPreferencesService } from 'vs/workbench/contrib/chat/common/editing/chatSessionReviewPreferences.service'
import { IChatThinkingTitleService } from 'vs/workbench/contrib/chat/common/chatThinkingTitleService.service'
import { IChatUtilityModelService } from 'vs/workbench/contrib/chat/common/chatUtilityModelService.service'
import { IComputerUseSetupService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/computerUseSetup.service'
import { ICopilotExtensionsService } from 'vs/workbench/contrib/chat/browser/aiCustomization/copilotExtensionsService.service'
import { ICopilotHomeService } from 'vs/platform/environment/common/copilotHome.service'
import { ILocalModelService } from 'vs/workbench/services/agentHost/common/localModelService.service'
import { registerAssets } from '../../assets'
import 'vs/platform/agentHost/common/agentHostStarter.config.contribution'
import 'vs/workbench/contrib/imageCarousel/browser/imageCarousel.contribution'
import 'vs/workbench/contrib/remoteCodingAgents/browser/remoteCodingAgents.contribution'
import 'vs/workbench/contrib/terminal/terminal.chat.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostChatInputPicker.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentSessions.contribution'
import 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationManagement.contribution'
import 'vs/workbench/contrib/chat/browser/contextContrib/chatContext.contribution'
import 'vs/workbench/contrib/chat/browser/onboarding/modelPickerTryout.contribution'
import 'vs/workbench/contrib/chat/browser/remoteAgentHost/remoteAgentHost.contribution'
import 'vs/workbench/contrib/chat/browser/attachments/chatReferenceAttachmentWidget.contribution'
import 'vs/workbench/contrib/chat/browser/attachments/transcriptContextAttachmentWidget.contribution'
import 'vs/workbench/api/browser/extensionHost.chat.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/experiments/agentSessionsExperiments.contribution'
import 'vs/workbench/contrib/screenshotTool/browser/screenshotTool.contribution'
import 'vs/workbench/contrib/codeEditor/browser/emptyTextEditorHint/emptyTextEditorHint'
import 'vs/workbench/contrib/sessions/browser/chatBackgroundActions'

import petAssets from 'vs/workbench/contrib/chat/browser/widget/media/chatPet/**/*.png'

registerAssets(petAssets)

class DefaultAccountService implements IDefaultAccountService {
  declare _serviceBrand: undefined
  constructor(private defaultAccount: IDefaultAccount | null) {}

  resolveGitHubUrl: IDefaultAccountService['resolveGitHubUrl'] = (path) => path
  currentDefaultAccount: IDefaultAccountService['currentDefaultAccount'] = this.defaultAccount

  onDidChangePolicyData: IDefaultAccountService['onDidChangePolicyData'] = Event.None
  policyData: IDefaultAccountService['policyData'] = null
  managedSettingsFetchStatus: IDefaultAccountService['managedSettingsFetchStatus'] = null
  managedSettingsFetchedAt: IDefaultAccountService['managedSettingsFetchedAt'] = null
  managedSettingsRawResponse: IDefaultAccountService['managedSettingsRawResponse'] = undefined
  managedSettingsCompatibilityError: IDefaultAccountService['managedSettingsCompatibilityError'] =
    null
  onDidChangeManagedSettingsCompatibilityError: IDefaultAccountService['onDidChangeManagedSettingsCompatibilityError'] =
    Event.None
  managedSettingsFreshness: IDefaultAccountService['managedSettingsFreshness'] =
    MANAGED_SETTINGS_FRESHNESS_NOT_REQUIRED
  onDidChangeManagedSettingsFreshness: IDefaultAccountService['onDidChangeManagedSettingsFreshness'] =
    Event.None

  getDefaultAccountAuthenticationProvider: IDefaultAccountService['getDefaultAccountAuthenticationProvider'] =
    () => ({ id: 'default', name: 'Default', enterprise: false })
  setDefaultAccountProvider: IDefaultAccountService['setDefaultAccountProvider'] = () => {}
  refresh: IDefaultAccountService['refresh'] = async () => null
  signIn: IDefaultAccountService['signIn'] = async () => null

  readonly onDidChangeDefaultAccount: IDefaultAccountService['onDidChangeDefaultAccount'] =
    Event.None

  getDefaultAccount: IDefaultAccountService['getDefaultAccount'] = async () => this.defaultAccount

  copilotTokenInfo: IDefaultAccountService['copilotTokenInfo'] = null
  onDidChangeCopilotTokenInfo: IDefaultAccountService['onDidChangeCopilotTokenInfo'] = Event.None
  signOut: IDefaultAccountService['signOut'] = async () => {}
}

export interface ChatServiceOverrideOptions {
  defaultAccount?: IDefaultAccount
}

export default function getServiceOverride({
  defaultAccount
}: ChatServiceOverrideOptions = {}): IEditorOverrideServices {
  return {
    [IDefaultAccountService.toString()]: new SyncDescriptor(
      DefaultAccountService,
      [defaultAccount],
      true
    ),
    [IChatService.toString()]: new SyncDescriptor(ChatService, [], true),
    [IChatWidgetService.toString()]: new SyncDescriptor(ChatWidgetService, [], true),
    [IQuickChatService.toString()]: new SyncDescriptor(QuickChatService, [], true),
    [IChatAccessibilityService.toString()]: new SyncDescriptor(ChatAccessibilityService, [], true),
    [IChatWidgetHistoryService.toString()]: new SyncDescriptor(ChatWidgetHistoryService, [], true),
    [ILanguageModelsService.toString()]: new SyncDescriptor(LanguageModelsService, [], true),
    [IChatSlashCommandService.toString()]: new SyncDescriptor(ChatSlashCommandService, [], true),
    [IChatAgentService.toString()]: new SyncDescriptor(ChatAgentService, [], true),
    [IChatVariablesService.toString()]: new SyncDescriptor(ChatVariablesService, [], true),
    [IChatCodeBlockContextProviderService.toString()]: new SyncDescriptor(
      ChatCodeBlockContextProviderService,
      [],
      true
    ),
    [ILanguageModelStatsService.toString()]: new SyncDescriptor(
      LanguageModelStatsService,
      [],
      true
    ),
    [ILanguageModelIgnoredFilesService.toString()]: new SyncDescriptor(
      LanguageModelIgnoredFilesService,
      [],
      true
    ),
    [IChatAgentNameService.toString()]: new SyncDescriptor(ChatAgentNameService, [], true),
    [ILanguageModelToolsService.toString()]: new SyncDescriptor(
      LanguageModelToolsService,
      [],
      true
    ),
    [ICodeMapperService.toString()]: new SyncDescriptor(CodeMapperService, [], true),
    [IChatEditingService.toString()]: new SyncDescriptor(ChatEditingService, [], true),
    [IChatTransferService.toString()]: new SyncDescriptor(ChatTransferService, [], true),
    [IChatMarkdownAnchorService.toString()]: new SyncDescriptor(
      ChatMarkdownAnchorService,
      [],
      true
    ),
    [IChatEntitlementService.toString()]: new SyncDescriptor(ChatEntitlementService, [], true),
    [IChatStatusItemService.toString()]: new SyncDescriptor(ChatStatusItemService, [], true),
    [IChatContextPickService.toString()]: new SyncDescriptor(ChatContextPickService, [], true),
    [IChatAttachmentResolveService.toString()]: new SyncDescriptor(
      ChatAttachmentResolveService,
      [],
      true
    ),
    [IRemoteCodingAgentsService.toString()]: new SyncDescriptor(
      RemoteCodingAgentsService,
      [],
      true
    ),
    [IChatSessionsService.toString()]: new SyncDescriptor(ChatSessionsService, [], true),
    [IChatOutputRendererService.toString()]: new SyncDescriptor(
      ChatOutputRendererService,
      [],
      true
    ),
    [IChatTodoListService.toString()]: new SyncDescriptor(ChatTodoListService, [], true),
    [IChatLayoutService.toString()]: new SyncDescriptor(ChatLayoutService, [], true),
    [IAiEditTelemetryService.toString()]: new SyncDescriptor(AiEditTelemetryServiceImpl, [], true),
    [IChatModeService.toString()]: new SyncDescriptor(ChatModeService, [], true),
    [ILanguageModelToolsConfirmationService.toString()]: new SyncDescriptor(
      LanguageModelToolsConfirmationService,
      [],
      true
    ),
    [IChatContextService.toString()]: new SyncDescriptor(ChatContextService, [], true),
    [ITerminalChatService.toString()]: new SyncDescriptor(TerminalChatService, [], true),
    [IAgentSessionsService.toString()]: new SyncDescriptor(AgentSessionsService, [], true),
    [ICodeCompareModelService.toString()]: new SyncDescriptor(CodeCompareModelService, [], true),
    [IAgentSessionProjectionService.toString()]: new SyncDescriptor(
      AgentSessionProjectionService,
      [],
      true
    ),
    [IAgentTitleBarStatusService.toString()]: new SyncDescriptor(
      AgentTitleBarStatusService,
      [],
      true
    ),
    [ILanguageModelsConfigurationService.toString()]: new SyncDescriptor(
      LanguageModelsConfigurationService,
      [],
      true
    ),
    [IChatTipService.toString()]: new SyncDescriptor(ChatTipService, [], true),
    [IChatEditingExplanationModelManager.toString()]: new SyncDescriptor(
      ChatEditingExplanationModelManager,
      [],
      true
    ),
    [IChatOutputPartStateCache.toString()]: new SyncDescriptor(ChatOutputPartStateCache, [], true),
    [ITerminalSandboxService.toString()]: new SyncDescriptor(TerminalSandboxService, [], true),
    [ISandboxHelperService.toString()]: new SyncDescriptor(NullSandboxHelperService, [], true),
    [IAgentPluginService.toString()]: new SyncDescriptor(AgentPluginService, [], true),
    [IPluginMarketplaceService.toString()]: new SyncDescriptor(PluginMarketplaceService, [], true),
    [IAgentPluginRepositoryService.toString()]: new SyncDescriptor(
      AgentPluginRepositoryService,
      [],
      true
    ),
    [IPluginInstallService.toString()]: new SyncDescriptor(PluginInstallService, [], true),
    [IChatAttachmentWidgetRegistry.toString()]: new SyncDescriptor(
      DefaultChatAttachmentWidgetRegistry,
      [],
      true
    ),
    [IChatDebugService.toString()]: new SyncDescriptor(ChatDebugServiceImpl, [], true),
    [IChatResponseResourceFileSystemProvider.toString()]: new SyncDescriptor(
      ChatResponseResourceFileSystemProvider,
      [],
      true
    ),
    [IChatArtifactsService.toString()]: new SyncDescriptor(ChatArtifactsService, [], true),
    [IWorkspacePluginSettingsService.toString()]: new SyncDescriptor(
      WorkspacePluginSettingsService,
      [],
      true
    ),
    [IChatImageCarouselService.toString()]: new SyncDescriptor(ChatImageCarouselService, [], true),
    [IPluginGitService.toString()]: new SyncDescriptor(BrowserPluginGitCommandService, [], true),
    [IAgentNetworkFilterService.toString()]: new SyncDescriptor(
      AgentNetworkFilterService,
      [],
      true
    ),
    [IAgentHostFileSystemService.toString()]: new SyncDescriptor(
      AgentHostFileSystemService,
      [],
      false // create the service asap because it registers the 'vscode-agent-host' fileService provider
    ),
    [IAgentHostSessionWorkingDirectoryResolver.toString()]: new SyncDescriptor(
      AgentHostSessionWorkingDirectoryResolver,
      [],
      true
    ),
    [IAgentHostNewSessionFolderService.toString()]: new SyncDescriptor(
      AgentHostNewSessionFolderService,
      [],
      true
    ),
    [IAgentHostToolSetEnablementService.toString()]: new SyncDescriptor(
      AgentHostToolSetEnablementService,
      [],
      true
    ),
    [IAgentHostTerminalService.toString()]: new SyncDescriptor(AgentHostTerminalService, [], true),
    [IAgentHostConnectionsService.toString()]: new SyncDescriptor(
      AgentHostConnectionsService,
      [],
      true
    ),
    [IAgentHostActiveClientService.toString()]: new SyncDescriptor(
      AgentHostActiveClientService,
      [],
      true
    ),
    [IToolResultCompressor.toString()]: new SyncDescriptor(ToolResultCompressorService, [], true),
    [IChatGoalSummaryService.toString()]: new SyncDescriptor(ChatGoalSummaryService, [], true),
    [IChatResponseFileChangesService.toString()]: new SyncDescriptor(
      EditorChatResponseFileChangesService,
      [],
      true
    ),
    [IChatToolRiskAssessmentService.toString()]: new SyncDescriptor(
      ChatToolRiskAssessmentService,
      [],
      true
    ),
    [IPlanReviewFeedbackService.toString()]: new SyncDescriptor(
      PlanReviewFeedbackService,
      [],
      true
    ),
    [IChatInputNotificationService.toString()]: new SyncDescriptor(
      ChatInputNotificationService,
      [],
      true
    ),
    [IChatPhoneInputPresenter.toString()]: new SyncDescriptor(
      ChatPhoneInputPresenterService,
      [],
      true
    ),
    [IAgentHostResourceService.toString()]: new SyncDescriptor(AgentHostResourceService, [], true),
    [IAgentHostUntitledProvisionalSessionService.toString()]: new SyncDescriptor(
      AgentHostUntitledProvisionalSessionService,
      [],
      true
    ),
    [IAgentHostDebugLogsExportService.toString()]: new SyncDescriptor(
      BrowserAgentHostDebugLogsExportService,
      [],
      true
    ),
    [IAgentHostImportConversationStore.toString()]: new SyncDescriptor(
      AgentHostImportConversationStore,
      [],
      true
    ),
    [IAgentHostProtectedResourcesService.toString()]: new SyncDescriptor(
      AgentHostProtectedResourcesService,
      [],
      true
    ),
    [IAgentHostSessionWorkingDirectorySynchronizer.toString()]: new SyncDescriptor(
      AgentHostSessionWorkingDirectorySynchronizer,
      [],
      true
    ),
    [IAgentHostShellInitSynchronizer.toString()]: new SyncDescriptor(
      AgentHostShellInitSynchronizer,
      [],
      true
    ),
    [IAgentSdkSetupService.toString()]: new SyncDescriptor(AgentSdkSetupService, [], true),
    [ICodexAccountService.toString()]: new SyncDescriptor(CodexAccountService, [], true),
    [IChatInputNoticeHubService.toString()]: new SyncDescriptor(
      ChatInputNoticeHubService,
      [],
      true
    ),
    [IChatModelFeedbackSurveyService.toString()]: new SyncDescriptor(
      ChatModelFeedbackSurveyService,
      [],
      true
    ),
    [IChatPasteTargetService.toString()]: new SyncDescriptor(ChatPasteTargetService, [], true),
    [IChatPetService.toString()]: new SyncDescriptor(ChatPetService, [], true),
    [IChatPetWidgetService.toString()]: new SyncDescriptor(ChatPetWidgetService, [], true),
    [IChatRequestOriginService.toString()]: new SyncDescriptor(ChatRequestOriginService, [], true),
    [IChatSideChatService.toString()]: new SyncDescriptor(ChatSideChatService, [], true),
    [IChatSubmitRequestHandlerService.toString()]: new SyncDescriptor(
      ChatSubmitRequestHandlerService,
      [],
      true
    ),
    [ICustomizationMigrationService.toString()]: new SyncDescriptor(
      CustomizationMigrationService,
      [],
      true
    ),
    [IDictationOnboardingService.toString()]: new SyncDescriptor(
      DictationOnboardingService,
      [],
      true
    ),
    [ISessionChatPillVisibilityService.toString()]: new SyncDescriptor(
      SessionChatPillVisibility,
      [],
      true
    ),
    [ISessionSummaryHoverService.toString()]: new SyncDescriptor(
      SessionSummaryHoverService,
      [],
      true
    ),
    [ITerminalChatSessionResolver.toString()]: new SyncDescriptor(
      TerminalChatSessionResolver,
      [],
      true
    ),
    [IAgentHostEnablementService.toString()]: new SyncDescriptor(
      WebAgentHostEnablementService,
      [],
      false
    ),
    [IAgentHostService.toString()]: new SyncDescriptor(
      EditorRemoteAgentHostServiceClient,
      [],
      true
    ),
    [ILinkPresentationService.toString()]: new SyncDescriptor(LinkPresentationService, [], true),
    [IAgentHostByokLmHandler.toString()]: new SyncDescriptor(AgentHostByokLmHandler, [], true),
    [IAICustomizationItemsModel.toString()]: new SyncDescriptor(
      AICustomizationItemsModel,
      [],
      true
    ),
    [IPlatformCustomizationMarketplaceService.toString()]: new SyncDescriptor(
      PlatformCustomizationMarketplaceWorkbenchService,
      [],
      true
    ),
    [ICustomizationMarketplaceService.toString()]: new SyncDescriptor(
      CustomizationMarketplaceWorkbenchService,
      [],
      true
    ),
    [ICopilotConnectorsService.toString()]: new SyncDescriptor(CopilotConnectorsService, [], true),
    [ICustomizationMarketplaceInstallService.toString()]: new SyncDescriptor(
      CustomizationMarketplaceInstallService,
      [],
      true
    ),
    [IChatTerminalOutputTextModelService.toString()]: new SyncDescriptor(
      ChatTerminalOutputTextModelService,
      [],
      true
    ),
    [IChatHarnessSwitchFeedbackSurveyService.toString()]: new SyncDescriptor(
      ChatHarnessSwitchFeedbackSurveyService,
      [],
      true
    ),
    [IAgentPluginEnablementService.toString()]: new SyncDescriptor(
      AgentPluginEnablementService,
      [],
      true
    ),
    [ICustomizationMigrationTelemetryService.toString()]: new SyncDescriptor(
      CustomizationMigrationTelemetryService,
      [],
      true
    ),
    [ICustomizationsTelemetryService.toString()]: new SyncDescriptor(
      CustomizationsTelemetryService,
      [],
      true
    ),
    [IChatUserInteractionOTelService.toString()]: new SyncDescriptor(
      ChatUserInteractionOTelService,
      [],
      true
    ),
    [IRemoteAgentHostConnectionCustomizationService.toString()]: new SyncDescriptor(
      RemoteAgentHostConnectionCustomizationService,
      [],
      true
    ),
    [IRemoteAgentHostAuthenticationService.toString()]: new SyncDescriptor(
      RemoteAgentHostAuthenticationService,
      [],
      true
    ),
    [ICodexContinuationService.toString()]: new SyncDescriptor(CodexContinuationService, [], true),
    [IAgentHostAdvertisedAuthenticationResolver.toString()]: new SyncDescriptor(
      RemoteAgentHostAuthenticationResolver,
      [],
      true
    ),
    [IAgentHostMcpAppToolsService.toString()]: new SyncDescriptor(
      AgentHostMcpAppToolsService,
      [],
      true
    ),
    [IAgentHostMcpOAuthMetadataService.toString()]: new SyncDescriptor(
      AgentHostMcpOAuthMetadataService,
      [],
      true
    ),
    [IAgentHostPolicyContinuationService.toString()]: new SyncDescriptor(
      AgentHostPolicyContinuationService,
      [],
      true
    ),
    [IArtifactIntegrationRegistry.toString()]: new SyncDescriptor(
      ArtifactIntegrationRegistry,
      [],
      true
    ),
    [IChatOpenDiagnosticsService.toString()]: new SyncDescriptor(
      ChatOpenDiagnosticsService,
      [],
      true
    ),
    [IChatSessionReviewPreferencesService.toString()]: new SyncDescriptor(
      ChatSessionReviewPreferencesService,
      [],
      true
    ),
    [IChatThinkingTitleService.toString()]: new SyncDescriptor(ChatThinkingTitleService, [], true),
    [IChatUtilityModelService.toString()]: new SyncDescriptor(ChatUtilityModelService, [], true),
    [IComputerUseSetupService.toString()]: new SyncDescriptor(ComputerUseSetupService, [], true),
    [ICopilotExtensionsService.toString()]: new SyncDescriptor(CopilotExtensionsService, [], true),
    [ICopilotHomeService.toString()]: new SyncDescriptor(WorkbenchCopilotHomeService, [], true),
    [ILocalModelService.toString()]: new SyncDescriptor(LocalModelService, [], true),
    [IChatEditPresentationService.toString()]: new SyncDescriptor(
      DefaultChatEditPresentationService,
      [],
      true
    ),
    [IScreenshotToolService.toString()]: new SyncDescriptor(ScreenshotToolService, [], true),
    [IChatViewHostService.toString()]: new SyncDescriptor(ChatViewHostService, [], true),
    [IChatUserImageAttachmentService.toString()]: new SyncDescriptor(
      ChatUserImageAttachmentService,
      [],
      true
    ),
    [IChatViewSessionsListService.toString()]: new SyncDescriptor(
      ChatViewSessionsListService,
      [],
      true
    ),
    [ICustomizationInstallationConfigurationService.toString()]: new SyncDescriptor(
      CustomizationInstallationConfigurationService,
      [],
      true
    ),
    [ILocalChatAvailabilityService.toString()]: new SyncDescriptor(
      LocalChatAvailabilityService,
      [],
      true
    ),
    [IWorktreeSendChoiceTargetService.toString()]: new SyncDescriptor(
      WorktreeSendChoiceTargetService,
      [],
      true
    ),
    [IAgentHostWorktreeLocationsCache.toString()]: new SyncDescriptor(
      AgentHostWorktreeLocationsCache,
      [],
      true
    ),
    [IAgentHostWorktreeSendChoiceService.toString()]: new SyncDescriptor(
      AgentHostWorktreeSendChoice,
      [() => Date.now()],
      false
    ),
    [IRemoteGitHubEnvironmentSharingService.toString()]: new SyncDescriptor(
      RemoteGitHubEnvironmentSharingService,
      [],
      true
    ),
    [IExtensionRemoteAgentHostsService.toString()]: new SyncDescriptor(
      ExtensionRemoteAgentHostsService,
      [],
      true
    ),
    [ISessionAttentionService.toString()]: new SyncDescriptor(SessionAttentionService, [], true),
    [ISessionsViewLocator.toString()]: new SyncDescriptor(SessionsViewLocator, [], true),
    [INewSessionWorktreeSendChoiceService.toString()]: new SyncDescriptor(
      NewSessionWorktreeSendChoiceService,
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
    [IChangesViewService.toString()]: new SyncDescriptor(ChangesViewService, [], true)
  }
}

export type { ITelemetryData, TelemetryLevel } from 'vs/platform/telemetry/common/telemetry'
export { ChatEntitlement, type IChatEntitlementContextState, type IDefaultAccount }

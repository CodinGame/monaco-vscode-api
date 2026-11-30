import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { IExtensionRecommendationNotificationService } from 'vs/platform/extensionRecommendations/common/extensionRecommendations.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'

import getCommonServiceOverride, { type ExtensionGalleryOptions } from './common.js'
import { NullExtensionRecommendationNotificationService } from 'vs/sessions/services/extensionRecommendations/common/extensionRecommendationNotificationService.js'
import { NullExtensionRecommendationsService } from 'vs/sessions/services/extensionRecommendations/common/extensionRecommendationsService.js'
import { IExtensionRecommendationsService } from 'vs/workbench/services/extensionRecommendations/common/extensionRecommendations.service'

export default function getServiceOverride({
  webOnly = false,
  transformExtensionGalleryManifest
}: ExtensionGalleryOptions = {}): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride({ webOnly, transformExtensionGalleryManifest }),
    [IExtensionRecommendationNotificationService.toString()]: new SyncDescriptor(
      NullExtensionRecommendationNotificationService,
      [],
      true
    ),
    [IExtensionRecommendationsService.toString()]: new SyncDescriptor(
      NullExtensionRecommendationsService,
      [],
      true
    )
  }
}

export type { IExtensionGalleryManifest, ExtensionGalleryOptions } from './common.js'

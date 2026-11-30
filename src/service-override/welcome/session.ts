import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import getCommonServiceOverride from './common'
import 'vs/workbench/contrib/welcomeGettingStarted/common/gettingStartedContent'

export default function getServiceOverride(): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride()
  }
}

import {type PluginContext} from '@lmstudio/sdk';
import {configSchematics,globalFields} from './config';
import {toolsProvider} from './toolsProvider';
export {configSchematics,globalFields,toolsProvider};
export {provideSelectedTools,imagePresenter} from './toolsProvider';
export * from './imageDisplay';
export * from './localMcp';
export * from './calendarMeetingInput';
export * from './readReferences';
export * from './cardEdits';
export * from './selection';
export {modelResult,MODEL_RESULT_VERSION} from './modelResult';
export * from './nameSelection';
export * from './cardPosition';
export * from './cardReading';
export async function main(context: PluginContext) {
  context.withGlobalConfigSchematics?.(globalFields);
  context.withConfigSchematics(configSchematics);
  context.withToolsProvider(toolsProvider);
}

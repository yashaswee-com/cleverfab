import { CalculatorWidget } from "./calculator-widget";
import {
  CustomMessageWidget,
  InfoMessageWidget,
  WelcomeMessageWidget,
} from "./custom-message-widget";
import { DogPictureWidget } from "./dog-picture-widget";

export { DogPictureWidget } from "./dog-picture-widget";
export { CalculatorWidget } from "./calculator-widget";
export {
  CustomMessageWidget,
  WelcomeMessageWidget,
  InfoMessageWidget,
} from "./custom-message-widget";

// Widget registry for easy access
export const WIDGET_REGISTRY = {
  dogPicture: DogPictureWidget,
  calculator: CalculatorWidget,
  customMessage: CustomMessageWidget,
  welcomeMessage: WelcomeMessageWidget,
  infoMessage: InfoMessageWidget,
} as const;

export type WidgetName = keyof typeof WIDGET_REGISTRY;

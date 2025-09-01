import { Widget, WidgetProps } from "@/types/clever-fab";

interface WidgetWithProps extends Widget {
  parentProps?: Record<string, any>;
}

export class WidgetRegistry {
  private widgets: Map<string, WidgetWithProps> = new Map();
  private setState: (stateUpdater: (prevState: any) => any) => void;
  private actionProvider: any;

  constructor(
    setStateFunc: (stateUpdater: (prevState: any) => any) => void,
    actionProvider: any
  ) {
    this.setState = setStateFunc;
    this.actionProvider = actionProvider;
  }

  addWidget(widget: Widget, parentProps: Record<string, any> = {}) {
    this.widgets.set(widget.widgetName, {
      ...widget,
      parentProps: { ...parentProps },
    });
  }

  getWidget(widgetName: string, options: any): React.ReactElement | null {
    const widget = this.widgets.get(widgetName);

    if (!widget) {
      console.warn(`Widget "${widgetName}" not found in registry`);
      return null;
    }

    const props: WidgetProps = {
      scrollIntoView: options.scrollIntoView,
      setState: this.setState,
      actionProvider: this.actionProvider || options.actions,
      actions: options.actions,
      state: options,
      payload: options.payload,
      ...widget.parentProps,
      ...this.getObject(widget.props),
      ...this.mapStateToProps(widget.mapStateToProps, options),
    };

    try {
      const widgetElement = widget.widgetFunc(props);
      return widgetElement;
    } catch (error) {
      console.error(`Error rendering widget "${widgetName}":`, error);
      return null;
    }
  }

  private mapStateToProps(
    props: string[] | undefined,
    state: any
  ): Record<string, any> {
    if (!props || !Array.isArray(props)) return {};

    const result: Record<string, any> = {};
    for (const prop of props) {
      if (state[prop] !== undefined) {
        result[prop] = state[prop];
      }
    }
    return result;
  }

  private getObject(object: any): Record<string, any> {
    if (typeof object === "object" && object !== null) {
      return object;
    }
    return {};
  }

  hasWidget(widgetName: string): boolean {
    return this.widgets.has(widgetName);
  }

  getWidgetNames(): string[] {
    return [...this.widgets.keys()];
  }

  clearWidgets(): void {
    this.widgets.clear();
  }
}

import {
  Alignment,
  Fit,
  Layout,
  Rive,
  type StateMachineInput,
} from '@rive-app/canvas';
import { getRiveAssetUrl, RIVE_STATE_MACHINE } from './config';

export interface RiveControllerCallbacks {
  onReady?: () => void;
  onError?: (message: string) => void;
}

export class RiveScreenController {
  private instance: Rive | null = null;
  private isLoaded = false;
  private pendingArtboard: string | null = null;
  private currentCallbacks: RiveControllerCallbacks = {};
  private inputs = new Map<string, StateMachineInput>();
  private pendingValues = new Map<string, boolean | number>();
  private pendingTriggers: string[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private onWindowResize: (() => void) | null = null;

  /**
   * Mounts a single persistent Rive instance on the canvas so the `.riv` file
   * loads only once. Subsequent artboard switches reuse the instance via
   * `reset()`, cleaning up the outgoing artboard and state machine in WASM
   * without re-fetching the asset.
   */
  public showArtboard(
    canvas: HTMLCanvasElement,
    artboard: string,
    callbacks: RiveControllerCallbacks = {},
  ): void {
    this.currentCallbacks = callbacks;
    this.pendingArtboard = artboard;
    this.clearPendingInputs();

    if (!this.instance) {
      const src = getRiveAssetUrl();
      const rive = new Rive({
        src,
        canvas,
        artboard,
        stateMachines: RIVE_STATE_MACHINE,
        autoplay: true,
        layout: new Layout({
          fit: Fit.Contain,
          alignment: Alignment.Center,
        }),
        onLoad: () => {
          if (this.instance !== rive) return;

          this.isLoaded = true;
          this.attachResizeListeners(canvas);

          // If the user switched screens while the file was still fetching,
          // jump straight to the latest requested artboard.
          if (this.pendingArtboard && this.pendingArtboard !== artboard) {
            this.applyReset(this.pendingArtboard);
          } else {
            rive.resizeDrawingSurfaceToCanvas();
            this.refreshInputs();
            this.flushPendingInputs();
            this.currentCallbacks.onReady?.();
          }
        },
        onLoadError: () => {
          if (this.instance !== rive) return;

          this.isLoaded = false;
          this.inputs.clear();
          this.clearPendingInputs();
          this.instance = null;

          try {
            rive.cleanup();
          } catch {
            // Ignore cleanup errors on a failed initial load
          }

          this.currentCallbacks.onError?.(
            `Impossible de charger l'animation Rive (${artboard}) depuis ${src}.`,
          );
        },
      });

      this.instance = rive;
      return;
    }

    if (this.isLoaded) {
      this.applyReset(artboard);
    }
  }

  public setBoolean(name: string, value: boolean): void {
    const inp = this.inputs.get(name);
    if (inp) {
      inp.value = value;
    } else {
      this.pendingValues.set(name, value);
    }
  }

  public setNumber(name: string, value: number): void {
    const inp = this.inputs.get(name);
    if (inp) {
      inp.value = value;
    } else {
      this.pendingValues.set(name, value);
    }
  }

  public fireTrigger(name: string): void {
    const inp = this.inputs.get(name);
    if (inp) {
      inp.fire();
    } else {
      this.pendingTriggers.push(name);
    }
  }

  public cleanup(): void {
    this.isLoaded = false;
    this.pendingArtboard = null;
    this.inputs.clear();
    this.clearPendingInputs();

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.onWindowResize) {
      window.removeEventListener('resize', this.onWindowResize);
      this.onWindowResize = null;
    }
    if (this.instance) {
      this.instance.cleanup();
      this.instance = null;
    }
  }

  private applyReset(artboard: string): void {
    if (!this.instance) return;
    this.inputs.clear();
    this.instance.reset({
      artboard,
      stateMachines: RIVE_STATE_MACHINE,
      autoplay: true,
    });
    this.instance.resizeDrawingSurfaceToCanvas();
    this.refreshInputs();
    this.flushPendingInputs();
    this.currentCallbacks.onReady?.();
  }

  private refreshInputs(): void {
    this.inputs.clear();
    if (!this.instance) return;
    const smInputs = this.instance.stateMachineInputs(RIVE_STATE_MACHINE) ?? [];
    for (const inp of smInputs) {
      this.inputs.set(inp.name, inp);
    }
  }

  private flushPendingInputs(): void {
    for (const [name, value] of this.pendingValues) {
      const inp = this.inputs.get(name);
      if (inp) {
        inp.value = value;
      }
    }
    for (const name of this.pendingTriggers) {
      const inp = this.inputs.get(name);
      if (inp) {
        inp.fire();
      }
    }
    this.clearPendingInputs();
  }

  private clearPendingInputs(): void {
    this.pendingValues.clear();
    this.pendingTriggers = [];
  }

  private attachResizeListeners(canvas: HTMLCanvasElement): void {
    if (this.resizeObserver || this.onWindowResize) return;

    const handleResize = () => {
      this.instance?.resizeDrawingSurfaceToCanvas();
    };

    if (typeof ResizeObserver !== 'undefined') {
      const target = canvas.parentElement ?? canvas;
      this.resizeObserver = new ResizeObserver(handleResize);
      this.resizeObserver.observe(target);
    }

    this.onWindowResize = handleResize;
    window.addEventListener('resize', handleResize);
  }
}